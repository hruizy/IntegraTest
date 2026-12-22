import { strFromU8, unzipSync } from 'fflate'
import { check, safeLink, UserError } from '@/domain/text'

const esc = (x: string) => x.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const all = (n: Element | Document, k: string) => [...n.getElementsByTagNameNS('*', k)]
const first = (n: Element | Document, k: string) => all(n, k)[0] as Element | undefined
const attr = (n: Element | undefined, k = 'val') => n && [...n.attributes].find((a) => a.localName === k)?.value
const child = (n: Element | undefined, k: string) => n && [...n.children].find((c) => c.localName === k)
const toBase64 = (b: Uint8Array) => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s) }

interface Item { level: number; ordered: boolean; html: string }
/** Converteix paràgrafs numerats en llistes imbricades. */
function listHtml(items: Item[]): string {
  let out = ''
  for (let i = 0; i < items.length;) {
    const { level, ordered } = items[i]
    const tag = ordered ? 'ol' : 'ul'
    out += `<${tag}>`
    while (i < items.length && items[i].level >= level && (items[i].level > level || items[i].ordered === ordered)) {
      out += `<li>${items[i].html}`
      let j = ++i
      while (j < items.length && items[j].level > level) j++
      if (j > i) out += listHtml(items.slice(i, j))
      i = j
      out += '</li>'
    }
    out += `</${tag}>`
  }
  return out
}

/** Llegeix text, format bàsic, llistes, taules i imatges d’un DOCX. No executa macros ni obre enllaços. */
export async function readWord(file: File): Promise<string> {
  check(file.size <= 20 * 1024 * 1024 && /\.docx$/i.test(file.name), 'Cal un DOCX de fins a 20 MiB.')
  let total = 0
  let files: Record<string, Uint8Array>
  try {
    files = unzipSync(new Uint8Array(await file.arrayBuffer()), {
      filter: (f) => {
        if (!/^word\/(document\.xml|numbering\.xml|_rels\/document\.xml\.rels|media\/[\w.-]+\.(?:png|jpe?g))$/i.test(f.name)) return false
        total += f.originalSize
        check(total <= 4e7, 'DOCX incomplet o massa gran.')
        return true
      },
    })
  } catch (e) { throw e instanceof UserError ? e : new UserError('DOCX incomplet o massa gran.') }
  const parse = (path: string) => {
    const text = strFromU8(files[path])
    check(!/<!DOCTYPE/i.test(text), 'DOCX incomplet o massa gran.')
    const doc = new DOMParser().parseFromString(text, 'application/xml')
    check(!doc.querySelector('parsererror'), 'DOCX incomplet o massa gran.')
    return doc
  }
  check(files['word/document.xml'], 'DOCX incomplet o massa gran.')
  const doc = parse('word/document.xml')
  const rels = new Map<string, string>()
  if (files['word/_rels/document.xml.rels']) for (const r of parse('word/_rels/document.xml.rels').documentElement.children) rels.set(r.getAttribute('Id') || '', r.getAttribute('Target') || '')
  // numId → nivells amb vinyeta
  const bullets = new Map<string, Set<string>>()
  if (files['word/numbering.xml']) {
    const num = parse('word/numbering.xml')
    const abstract = new Map(all(num, 'abstractNum').map((a) => [attr(a, 'abstractNumId'), new Set(all(a, 'lvl').filter((l) => attr(child(l, 'numFmt')) === 'bullet').map((l) => attr(l, 'ilvl') || '0'))]))
    for (const n of all(num, 'num')) bullets.set(attr(n, 'numId') || '', abstract.get(attr(child(n, 'abstractNumId'))) || new Set())
  }
  const picture = (n: Element) => {
    const name = rels.get(attr(first(n, 'blip'), 'embed') || '') || ''
    const data = files[`word/${name}`]
    if (!data) return '[Imatge no admesa]'
    return `<img alt="${esc(attr(first(n, 'docPr'), 'descr') || 'Imatge')}" src="data:image/${/png$/i.test(name) ? 'png' : 'jpeg'};base64,${toBase64(data)}">`
  }
  const inline = (n: Element): string => {
    const k = n.localName
    if (k === 't') return esc(n.textContent || '')
    if (k === 'br' || k === 'cr') return '<br>'
    if (k === 'tab') return ' '.repeat(4)
    if (k === 'drawing') return picture(n)
    if (!['p', 'hyperlink', 'r', 'sdt', 'sdtContent', 'ins', 'smartTag'].includes(k)) return ''
    let content = [...n.children].map(inline).join('')
    if (k === 'r' && content) {
      const props = child(n, 'rPr')
      for (const [key, tag] of [['b', 'strong'], ['i', 'em'], ['u', 'u'], ['strike', 's']]) {
        const el = child(props, key)
        if (el && !['false', '0', 'none'].includes(attr(el) || '')) content = `<${tag}>${content}</${tag}>`
      }
      const pt = Number(attr(child(props, 'sz'))) / 2
      if (pt > 0 && pt !== 12 && pt !== 11) content = `<span style="font-size:${pt}pt">${content}</span>`
    }
    if (k === 'hyperlink') {
      const href = rels.get(attr(n, 'id') || '') || ''
      if (safeLink(href)) content = `<a href="${esc(href)}">${content}</a>`
    }
    return content
  }
  const blocks = (parent: Element): string => {
    let out = ''
    let list: Item[] = []
    const close = () => { out += listHtml(list); list = [] }
    const visit = (n: Element) => {
      const k = n.localName
      if (k === 'sdt' || k === 'sdtContent' || k === 'ins') { for (const c of n.children) visit(c); return }
      if (k === 'tbl') {
        close()
        const rows = [...n.children].filter((r) => r.localName === 'tr').map((tr) => `<tr>${[...tr.children].filter((c) => c.localName === 'tc').map((tc) => {
          const span = Number(attr(child(child(tc, 'tcPr'), 'gridSpan'))) || 1
          return `<td${span > 1 ? ` colspan="${span}"` : ''}>${blocks(tc) || '<p></p>'}</td>`
        }).join('')}</tr>`)
        if (rows.length) out += `<table><tbody>${rows.join('')}</tbody></table>`
        return
      }
      if (k !== 'p') return
      const props = child(n, 'pPr')
      const h = attr(child(props, 'pStyle'))?.match(/^(?:heading|ttol|ttulo|title|títol|título)\s*([123])$/i)?.[1]
      const a = attr(child(props, 'jc'))
      const align = a === 'both' ? 'justify' : a === 'end' ? 'right' : a
      const style = align && ['center', 'right', 'justify'].includes(align) ? ` style="text-align:${align}"` : ''
      const content = inline(n)
      const num = child(props, 'numPr')
      const id = attr(child(num, 'numId'))
      if (num && id && id !== '0' && !h) {
        const level = attr(child(num, 'ilvl')) || '0'
        list.push({ level: Number(level), ordered: !!bullets.size && !bullets.get(id)?.has(level), html: `<p${style}>${content}</p>` })
        return
      }
      close()
      const tag = h ? `h${h}` : 'p'
      out += `<${tag}${style}>${content}</${tag}>`
    }
    for (const n of parent.children) visit(n)
    close()
    return out
  }
  const body = first(doc, 'body')
  const html = body ? blocks(body) : ''
  check(html, 'El document no té contingut compatible.')
  return html
}
