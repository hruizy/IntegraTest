import type { StudyContext } from '@/app/study'
import { type ClassAccount, db, one, put, putAll, type UploadJob } from '@/data/db'
import { MODULES } from '@/domain/content'
import { extract } from '@/domain/extract'
import type { LocalService } from '@/domain/resources'
import { cleanQuestion, validateQuestion } from '@/domain/quiz'
import { check, similar, uid } from '@/domain/text'
import type { Doc, Question } from '@/domain/types'
import { saveService } from '../resources/service'
import { type BoardItem, downloadMaterial, getCode, type Material, SERVER, setCode, upload } from './remote'

export const account = (study: StudyContext): ClassAccount | null => (study.profile.classAccount?.origin === SERVER && getCode(study.pid) ? study.profile.classAccount : null)
export async function leave(pid: string) {
  setCode(pid, '')
  await db.profiles.update(pid, { classAccount: undefined })
}
export const copies = (study: StudyContext, id: string) => study.docs.filter((d) => d.group?.id === id && d.group.origin === SERVER)
export const shareable = (study: StudyContext) => study.docs.filter((d) => d.hasFile && !d.group && MODULES.some((m) => m.code === d.code))

export async function send(study: StudyContext, job: UploadJob): Promise<Material> {
  const { pid } = study
  const me = account(study)
  check(me && me.id === job.owner, 'Entra amb l’accés que va preparar la pujada.')
  const doc = study.doc(job.doc)
  const file = await one('files', pid, job.doc)
  check(doc && file, 'El document original ja no hi és. Retira la pujada de la cua.')
  try {
    const m = await upload(getCode(pid), job, doc, file.blob)
    await db.queue.delete([pid, job.id])
    return m
  } catch (e) {
    await put('queue', pid, { ...job, error: (e as Error).message })
    throw e
  }
}

/** Desa una còpia pròpia. L’original s’ha de correspondre amb l’empremta publicada. */
export async function keepMaterial(study: StudyContext, m: Material) {
  const { file, parts } = await downloadMaterial(getCode(study.pid), m)
  const { blob, ...original } = await extract(file)
  check(original.hash === m.sha, 'L’original no coincideix amb l’empremta publicada.')
  check(study.modules.some((x) => x.code === m.code), 'Mòdul desconegut.')
  const doc: Doc = {
    ...original, extracted: original.parts, parts: parts.map((p) => ({ id: uid(), title: String(p.title), body: String(p.body), origin: String(p.origin || '') })), id: uid(), title: m.title,
    version: `Classe v${m.revision}`, author: m.author, code: m.code, unit: m.topic, tags: 'Grup classe', date: new Date(m.updated).toISOString().slice(0, 10), public: false,
    license: 'Ús intern · grup classe', refs: [], group: { origin: SERVER, id: m.id, revision: m.revision }, hasFile: true,
  }
  await db.transaction('rw', [db.docs, db.files], async () => {
    await putAll('docs', study.pid, [doc])
    await putAll('files', study.pid, [{ id: doc.id, blob }])
  })
  return doc.id
}

/** Copia al perfil una aportació aprovada del tauler. */
export async function keepItem(study: StudyContext, local: LocalService[], item: BoardItem) {
  check(item.status === 'approved', 'Encara no s’ha revisat.')
  const { pid } = study
  if (item.kind === 'service') { await saveService(pid, local, item.content, '', true); return 'Copiat als teus recursos.' }
  if (item.kind === 'date') {
    check(!(await db.agenda.where('pid').equals(pid).toArray()).some((x) => x.shared === item.id), 'Ja ho tens a l’agenda.')
    const { title, date, code } = item.content
    await put('agenda', pid, { id: uid(), title, date, code: study.modules.some((m) => m.code === code) ? code : '', shared: item.id })
    return 'Copiat a l’agenda.'
  }
  check(item.kind === 'question', 'Els avisos no es copien.')
  const p = item.content
  const doc = study.docs.find((d) => d.code === p.code && d.hash === p.source && d.parts.some((x) => x.title === p.section && x.body.includes(p.quote)))
  const part = doc?.parts.find((x) => x.title === p.section && x.body.includes(p.quote))
  check(doc && part && !study.blocked.has(part.id), 'Et cal la mateixa font amb l’apartat citat. Baixa primer el material.')
  const q = cleanQuestion({ ...p, doc: doc.id, part: part.id, version: doc.version } as unknown as Question)
  validateQuestion(q, study.docs)
  check(!study.bank.some((x) => similar(x.ask, q.ask)), 'Hi ha una pregunta duplicada o molt semblant.')
  await put('questions', pid, q)
  return 'Afegida al banc, pendent de revisar.'
}
