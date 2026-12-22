import { strFromU8, unzipSync } from 'fflate'
import { check, sha256, uid, UserError } from './text'
import type { Part } from './types'

export interface Extraction { blob: Blob; hash: string; filename: string; title: string; parts: Part[]; warnings: string[] }
const MAX = 20 * 1024 * 1024

async function pdfText(buf: ArrayBuffer, add: (title: string, body: string) => void) {
  const pdf = await import('pdfjs-dist')
  const { default: url } = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  // A l’edició portàtil el worker va incrustat com a data: i cal obrir-lo des d’un blob.
  const src = url.startsWith('data:') ? URL.createObjectURL(new Blob([await (await fetch(url)).arrayBuffer()], { type: 'text/javascript' })) : url
  pdf.GlobalWorkerOptions.workerSrc = src
  const task = pdf.getDocument({ data: new Uint8Array(buf), useSystemFonts: true })
  const doc = await task.promise
  try {
    check(doc.numPages <= 500, 'Màxim 500 pàgines.')
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n)
      const content = await page.getTextContent()
      add(`Pàgina ${n}`, content.items.map((t) => ('str' in t ? t.str + (t.hasEOL ? '\n' : ' ') : '')).join('').trim())
      page.cleanup()
    }
  } finally {
    await task.destroy()
    if (src !== url) URL.revokeObjectURL(src)
  }
}

function officeText(buf: ArrayBuffer, word: boolean, add: (title: string, body: string) => void, warnings: string[]) {
  let total = 0
  const wanted = (name: string) => (word ? name === 'word/document.xml' : /^ppt\/slides\/slide\d+\.xml$/.test(name))
  let files: Record<string, Uint8Array>
  try {
    files = unzipSync(new Uint8Array(buf), {
      filter: (f) => {
        if (!wanted(f.name)) return false
        total += f.originalSize
        check(total < 4e7, 'Fitxer Office no admès o massa gran.')
        return true
      },
    })
  } catch (e) { throw e instanceof UserError ? e : new UserError('Fitxer Office no admès o massa gran.') }
  const names = Object.keys(files).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  check(names.length && names.length <= 500, 'Fitxer Office no admès o massa gran.')
  for (const name of names) {
    const xml = strFromU8(files[name])
    check(!/<!DOCTYPE/i.test(xml), 'Fitxer Office no admès o massa gran.')
    const doc = new DOMParser().parseFromString(xml, 'application/xml')
    check(!doc.querySelector('parsererror'), 'Fitxer Office no admès o massa gran.')
    if (doc.getElementsByTagNameNS('*', 'tbl').length) warnings.push('Taula detectada. Revisa les files i les columnes.')
    const lines = [...doc.getElementsByTagNameNS('*', 'p')].map((p) => [...p.getElementsByTagNameNS('*', 't')].map((t) => t.textContent).join(''))
    if (word) {
      const chunks = ['']
      for (const l of lines) {
        const last = chunks[chunks.length - 1]
        if (last && last.length + l.length > 2400) chunks.push('')
        chunks[chunks.length - 1] += `${l}\n`
      }
      chunks.forEach((c, i) => { add(`Bloc ${i + 1}`, c.trim()) })
    } else add(`Diapositiva ${name.match(/\d+/)?.[0]}`, lines.join('\n'))
  }
}

/** Extreu el text d’un fitxer sense enviar-lo enlloc. */
export async function extract(file: File): Promise<Extraction> {
  check(file.size > 0 && file.size <= MAX, 'Fitxer buit o de més de 20 MiB.')
  const buf = await file.arrayBuffer()
  const hash = await sha256(buf)
  const blob = new Blob([buf])
  const ext = file.name.split('.').pop()?.toLowerCase() || ''
  const parts: Part[] = []
  const warnings: string[] = []
  const add = (title: string, body: string) => {
    if (!body.trim()) warnings.push(`${title} sense text. Pot requerir OCR.`)
    if (/\uFFFD|\t.*\t| {5}|\|.*\|/.test(body)) warnings.push(`${title} · comprova caràcters, taules i ordre.`)
    parts.push({ id: uid(), title, body, origin: title })
  }
  if (ext === 'pdf') {
    warnings.push('PDF · revisa columnes, taules i ordre de lectura.')
    try { await pdfText(buf, add) } catch (e) {
      if (e instanceof UserError) throw e
      console.error(e)
      throw new UserError('No s’ha pogut llegir el PDF. Pot estar protegit o malmès.')
    }
  } else if (ext === 'docx' || ext === 'pptx') officeText(buf, ext === 'docx', add, warnings)
  else if (['txt', 'md', 'markdown'].includes(ext)) {
    let str = new TextDecoder().decode(buf)
    if (str.includes('�')) {
      warnings.push('Possible codificació antiga. Revisa els accents.')
      str = new TextDecoder('windows-1252').decode(buf)
    }
    str.split(/(?=^#{1,6}\s)|\f/m).filter((b, _, all) => b.trim() || all.length === 1)
      .forEach((b, i) => { add(b.match(/^#+\s+(.+)/)?.[1] || `Apartat ${i + 1}`, b.trim()) })
  } else if (['png', 'jpg', 'jpeg', 'webp'].includes(ext)) {
    warnings.push('Imatge sense OCR integrat. Transcriu-la abans de desar.')
    add('Imatge', '')
  } else throw new UserError('Format desconegut. Utilitza PDF, DOCX, PPTX, TXT, MD o imatge.')
  return { blob, hash, filename: file.name, title: file.name.replace(/\.\w+$/, ''), parts, warnings }
}
