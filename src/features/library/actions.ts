import { db, putAll, rows } from '@/data/db'
import { check, norm, uid } from '@/domain/text'
import type { Conflict, Doc, Part } from '@/domain/types'
import type { StudyContext } from '@/app/study'

export interface Draft {
  doc: Pick<Doc, 'title' | 'code' | 'unit' | 'tags' | 'author' | 'version' | 'url' | 'license' | 'old' | 'filename' | 'hash' | 'extracted' | 'warnings'> & { parts: Part[] }
  blob: Blob | null
  /** Torna al grup per publicar la còpia desada. */
  share?: boolean
}
let draft: Draft | null = null
export const setDraft = (d: Draft | null) => { draft = d }
export const getDraft = () => draft

/** Línies iguals excepte per les xifres entre documents del mateix mòdul. */
export function detectConflicts(parts: Part[], code: string, docs: Doc[]): Conflict[] {
  const out: Conflict[] = []
  const shape = (l: string) => norm(l.replace(/\d+/g, ''))
  for (const p of parts) {
    if (!/\d/.test(p.body) || p.body.length > 40000) continue
    const lines = p.body.split('\n').filter((l) => l.length > 10 && /\d/.test(l)).map((l) => [l, shape(l)] as const)
    for (const d of docs.filter((x) => x.code === code))
      for (const b of d.parts) {
        const theirs = b.body.split('\n').map((l) => [l, shape(l)] as const)
        const hit = lines.find(([l, s]) => theirs.some(([t, u]) => t !== l && s === u))
        if (hit) out.push({ id: uid(), ids: [b.id, p.id], reason: `Possible diferència de xifres a «${hit[0].slice(0, 140)}». Compara les versions.`, resolution: '' })
      }
  }
  return out
}

export async function commitDraft(study: StudyContext, { doc, blob }: Draft): Promise<{ id: string; conflicts: number }> {
  check(doc.title.trim() && doc.version.trim(), 'Cal títol i versió.')
  check(doc.parts.some((p) => p.body.trim()), 'Falta el text. Revisa si cal OCR.')
  check(!study.docs.some((a) => a.title === doc.title.trim() && a.version === doc.version.trim()), 'Canvia la versió o el títol.')
  const parts = doc.parts.map((p, i) => ({ ...p, title: p.title.trim() || `Apartat ${i + 1}` }))
  const item: Doc = {
    ...doc, parts, id: uid(), title: doc.title.trim(), version: doc.version.trim(), public: false, license: doc.license || 'Privat',
    date: new Date().toISOString().slice(0, 10), refs: [], tags: doc.old ? `${doc.tags} · Històric` : doc.tags, hasFile: !!blob,
  }
  const conflicts = detectConflicts(parts, doc.code, study.docs)
  await db.transaction('rw', [db.docs, db.files, db.conflicts], async () => {
    await putAll('docs', study.pid, [item])
    if (blob) await putAll('files', study.pid, [{ id: item.id, blob }])
    await putAll('conflicts', study.pid, conflicts)
  })
  return { id: item.id, conflicts: conflicts.length }
}

/** Esborra un document propi amb les preguntes que en depenen. */
export async function deleteDoc(study: StudyContext, id: string) {
  const { pid } = study
  const d = study.doc(id)
  check(d, 'No s’ha trobat el document.')
  const parts = new Set(d.parts.map((p) => p.id))
  const questions = study.bank.filter((q) => q.doc === id).map((q) => q.id)
  const plans = (await rows('plans', pid)).map((p) => ({ ...p, parts: p.parts.filter((x) => !parts.has(x.id)), excluded: p.excluded.filter((x) => !parts.has(x)) }))
  await db.transaction('rw', [db.docs, db.files, db.questions, db.conflicts, db.flags, db.repeats, db.cards, db.plans], async () => {
    await db.docs.delete([pid, id])
    await db.files.delete([pid, id])
    for (const q of questions) for (const t of [db.questions, db.flags, db.repeats, db.cards]) await t.delete([pid, q])
    for (const c of study.conflicts) if (c.ids.some((x) => parts.has(x))) await db.conflicts.delete([pid, c.id])
    await putAll('plans', pid, plans)
  })
}
