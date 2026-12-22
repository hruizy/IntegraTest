import type { StudyContext } from '@/app/study'
import { put } from '@/data/db'
import { extract } from '@/domain/extract'
import { check, fileName, uid } from '@/domain/text'
import { setDraft } from '../library/actions'

export async function createNote(pid: string, title: string, html = '') {
  const id = uid()
  await put('notes', pid, { id, title: title.slice(0, 120), html, updated: Date.now() })
  return id
}
export async function createDrawing(pid: string, title: string) {
  const id = uid()
  await put('drawings', pid, { id, title, objects: [], updated: Date.now() })
  return id
}
/** Prepara una còpia per al temari o per al grup. L’original continua editable. */
export async function copyToLibrary(study: StudyContext, title: string, blob: Blob, ext: 'docx' | 'png', share: boolean, description?: string) {
  if (share) check(blob.size <= 10 * 1024 * 1024, 'La còpia supera 10 MiB. Redueix les imatges abans de compartir-la.')
  const { blob: file, ...x } = await extract(new File([blob], fileName(title, ext)))
  if (description !== undefined) {
    check(description.trim(), 'Cal una descripció per poder estudiar l’esquema.')
    x.parts[0].body = description.trim()
    x.warnings = []
  }
  const version = String(1 + study.docs.filter((d) => d.title === title).length)
  setDraft({ blob: file, share, doc: { ...x, title, extracted: structuredClone(x.parts), code: '0337', unit: '', tags: '', author: '', version, url: '', license: 'Privat', old: false } })
}
