import { strFromU8, strToU8, unzipSync, type Zippable, zip } from 'fflate'
import { z } from 'zod'
import type { Attempt } from '@/domain/cases'
import { builtinDoc, builtinQuestion, MODULES } from '@/domain/content'
import { cleanQuestion, score, validateQuestion } from '@/domain/quiz'
import type { LocalService } from '@/domain/resources'
import { check, fileName, similar, sha256, uid, unique, UserError } from '@/domain/text'
import type { Doc, Module, Question, Session, Study } from '@/domain/types'
import { type AgendaItem, db, type Drawing, newProfile, type Note, type Profile, type ProfileTables, putAll, rows, type TableName, TABLES } from './db'
import {
  zAgenda, zAttempt, zConflict, zDoc, zDrawing, zEssay, zModule, zNote, zPlan, zProfile, zQuestion, zRawQuestion, zRepeat, zService,
  zServiceContent, zSession, zSettings,
} from './schemas'

export type Snapshot = { profile: Profile; tables: { [K in TableName]: ProfileTables[K][] } }
const BAD = 'El paquet és incomplet, incompatible o ha canviat.'
const parse = <T>(schema: z.ZodType<T>, value: unknown, what: string): T => {
  const r = schema.safeParse(value)
  if (r.success) return r.data
  console.warn(what, r.error.issues.slice(0, 5))
  throw new UserError(BAD)
}
const emptyTables = () => Object.fromEntries(TABLES.map((t) => [t, []])) as unknown as Snapshot['tables']

const RAW = /^data:application\/octet-stream;base64,([\w+/=]+)$/
function rawToBlob(raw: string) {
  const m = raw.match(RAW)
  check(m, BAD)
  return new Blob([Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0))])
}
const sameDoc = (a: Doc, b: Doc) => a.version === b.version && JSON.stringify(a.parts) === JSON.stringify(b.parts)
const QUESTION_KEYS = ['doc', 'part', 'code', 'version', 'topic', 'goal', 'level', 'ask', 'quote', 'opts', 'key', 'state', 'issues'] as const
const sameQuestion = (a: Question, b: Question) => QUESTION_KEYS.every((k) => JSON.stringify(a[k]) === JSON.stringify(b[k]))

/** Converteix un perfil de les versions 1 i 2 a les taules actuals. */
// biome-ignore lint/suspicious/noExplicitAny: dades externes que es validen camp a camp
export async function fromLegacy(data: any): Promise<Snapshot> {
  check(data?.schema === 1 && Array.isArray(data.docs) && Array.isArray(data.bank), BAD)
  const t = emptyTables()
  const list = <T>(schema: z.ZodType<T>, value: unknown, what: string) => parse(z.array(schema), value ?? [], what)
  const profile = newProfile(parse(z.string().min(1), data.settings?.name, 'name'))
  profile.settings = parse(zSettings, data.settings, 'settings')
  profile.dictionary = list(z.string(), data.dictionary, 'dictionary')

  for (const m of list(zModule, data.modules, 'modules') as Module[]) {
    if (!MODULES.some((x) => x.code === m.code)) t.modules.push({ ...m, id: m.code })
    if (m.alias || m.year) profile.moduleMeta[m.code] = { alias: m.alias || '', year: m.year || '' }
  }
  const allDocs: Doc[] = []
  for (const item of data.docs) {
    const d = parse(zDoc, item, 'doc') as Doc
    allDocs.push(d)
    if (item.raw) {
      const blob = rawToBlob(item.raw)
      check((await sha256(await blob.arrayBuffer())) === d.hash, BAD)
      d.hasFile = true
      t.files.push({ id: d.id, blob })
    }
    const base = builtinDoc.get(d.id)
    if (!base || !sameDoc(base, d) || d.personalNote || d.public !== base.public) t.docs.push(d)
  }
  check(unique(allDocs.map((d) => d.id)), BAD)
  for (const q of list(zQuestion, data.bank, 'bank') as Question[]) {
    validateQuestion(q, allDocs)
    const base = builtinQuestion.get(q.id)
    if (!base || !sameQuestion(base, q)) t.questions.push(q)
  }
  t.plans = list(zPlan, data.plans, 'plans')
  const sessions = list(zSession, data.history, 'history').map((s): Session => {
    const full = { ...s, id: uid() } as Session
    check(JSON.stringify(score(full)) === JSON.stringify(s.result), BAD)
    if (full.original) full.original = { ...full.original, id: full.id }
    return full
  })
  // L’ordre original és del més recent al més antic. Es conserva si hi ha dates repetides.
  sessions.reverse().forEach((s, i) => { s.end = Math.max(s.end || 1, i ? sessions[i - 1].end + 1 : 1) })
  t.sessions = sessions
  if (data.session) t.sessions.push({ ...parse(zSession, data.session, 'session'), id: uid(), end: 0 } as Session)
  t.repeats = Object.entries(parse(z.record(z.string(), zRepeat), data.repeat ?? {}, 'repeat')).map(([id, r]) => ({ id, ...r }))
  t.cards = Object.entries(parse(z.record(z.string(), zRepeat), data.cardProgress ?? {}, 'cards')).map(([id, r]) => ({ id, ...r }))
  t.flags = list(z.string(), data.flags, 'flags').map((id) => ({ id }))
  t.conflicts = list(zConflict, data.conflicts, 'conflicts').map((c) => ({ ...c, id: c.id || uid() }))
  t.agenda = list(zAgenda, data.agenda, 'agenda')
  t.attempts = list(zAttempt, data.simulations, 'simulations') as Attempt[]
  t.essays = list(zEssay, data.essays, 'essays').map((e) => ({ ...e, id: e.id || uid() }))
  t.notes = list(zNote, data.documents, 'documents')
  t.drawings = list(zDrawing, data.drawings, 'drawings') as Drawing[]
  t.services = list(zService, data.localServices, 'services') as LocalService[]
  t.favorites = list(z.object({ id: z.string(), folder: z.string() }), data.savedServices, 'favorites')
  const verified = parse(z.record(z.string(), z.number()), data.verified ?? {}, 'verified')
  const issues = parse(z.record(z.string(), z.string()), data.serviceIssues ?? {}, 'issues')
  t.serviceMeta = [...new Set([...Object.keys(verified), ...Object.keys(issues)])].map((id) => ({ id, verified: verified[id], issue: issues[id] }))
  return { profile, tables: t }
}

export async function writeSnapshot({ profile, tables }: Snapshot, name = profile.name) {
  const id = uid()
  await db.transaction('rw', [db.profiles, ...TABLES.map((t) => db[t])], async () => {
    await db.profiles.add({ ...profile, id, name })
    for (const t of TABLES) await putAll(t, id, tables[t] as never)
  })
  return id
}

const zipAsync = (files: Zippable) =>
  new Promise<Uint8Array<ArrayBuffer>>((ok, no) => zip(files, { level: 6 }, (e, data) => (e ? no(e) : ok(data as Uint8Array<ArrayBuffer>))))

/** Còpia completa del perfil en un ZIP: data.json, manifest.json i els originals. */
export async function createBackup(pid: string) {
  const profile = await db.profiles.get(pid)
  check(profile, 'No s’ha trobat el perfil.')
  const { classAccount: _account, ...safe } = profile
  const tables: Record<string, unknown[]> = {}
  for (const t of TABLES) if (t !== 'files' && t !== 'queue') tables[t] = await rows(t, pid)
  const files: Zippable = {}
  const hashes: Record<string, string> = {}
  for (const f of await rows('files', pid)) {
    const bytes = new Uint8Array(await f.blob.arrayBuffer())
    hashes[f.id] = await sha256(bytes)
    files[`files/${f.id}`] = [bytes, { level: 0 }]
  }
  const data = JSON.stringify({ profile: safe, tables })
  files['data.json'] = strToU8(data)
  files['manifest.json'] = strToU8(JSON.stringify({ format: 'IntegraTest/2', type: 'backup', created: new Date().toISOString(), sha256: await sha256(data), files: hashes }))
  const blob = new Blob([await zipAsync(files)], { type: 'application/zip' })
  await db.profiles.update(pid, { lastBackup: Date.now() })
  return { blob, filename: fileName(`IntegraTest-${profile.name}-${new Date().toISOString().slice(0, 10)}`, 'zip') }
}

const SCHEMAS: Partial<Record<TableName, z.ZodType>> = {
  docs: zDoc, questions: zQuestion, plans: zPlan, sessions: zSession.extend({ id: z.string() }), repeats: zRepeat.extend({ id: z.string() }),
  cards: zRepeat.extend({ id: z.string() }), flags: z.object({ id: z.string() }), conflicts: zConflict.extend({ id: z.string() }), agenda: zAgenda,
  attempts: zAttempt, essays: zEssay.extend({ id: z.string() }), notes: zNote, drawings: zDrawing, services: zService,
  favorites: z.object({ id: z.string(), folder: z.string() }),
  serviceMeta: z.object({ id: z.string(), verified: z.number().optional(), issue: z.string().optional() }), modules: zModule.extend({ id: z.string() }),
}

async function readZip(bytes: Uint8Array<ArrayBuffer>): Promise<Snapshot> {
  let total = 0
  const files = unzipSync(bytes, { filter: (f) => { total += f.originalSize; check(total < 6e8, 'El fitxer és massa gran.'); return true } })
  check(files['data.json'] && files['manifest.json'], BAD)
  const manifest = JSON.parse(strFromU8(files['manifest.json']))
  const text = strFromU8(files['data.json'])
  check(manifest.format === 'IntegraTest/2' && manifest.type === 'backup' && manifest.sha256 === (await sha256(text)), BAD)
  const data = JSON.parse(text)
  const profile = parse(zProfile, data.profile, 'profile')
  const t = emptyTables()
  for (const [name, schema] of Object.entries(SCHEMAS)) (t as Record<string, unknown>)[name] = parse(z.array(schema), data.tables?.[name] ?? [], name)
  for (const s of t.sessions) if (s.end) check(JSON.stringify(score(s)) === JSON.stringify(s.result), BAD)
  for (const [id, hash] of Object.entries(manifest.files || {})) {
    const file = files[`files/${id}`] as Uint8Array<ArrayBuffer> | undefined
    check(file && (await sha256(file)) === hash, BAD)
    t.files.push({ id, blob: new Blob([file]) })
  }
  return { profile, tables: t }
}

export interface ShareData {
  modules: { code: string; name: string }[]
  docs: Doc[]
  bank: Question[]
  services?: z.infer<typeof zServiceContent>[]
  agenda?: { title: string; date: string; code: string }[]
}
export type Package = { type: 'backup'; snapshot: Snapshot } | { type: 'share'; data: ShareData }

/** Llegeix una còpia ZIP, una còpia JSON antiga o un paquet compartit. */
export async function readPackage(file: File): Promise<Package> {
  check(file.size > 0 && file.size < 3e8, 'Cal un fitxer inferior a 300 MB.')
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) return { type: 'backup', snapshot: await readZip(bytes) }
  // biome-ignore lint/suspicious/noExplicitAny: es valida tot seguit amb l’empremta i Zod
  let obj: any
  try { obj = JSON.parse(new TextDecoder().decode(bytes)) } catch { throw new UserError(BAD) }
  check(obj?.format === 'IntegraTest/1' && ['backup', 'share'].includes(obj.type) && obj.sha256 === (await sha256(JSON.stringify(obj.data))), BAD)
  if (obj.type === 'backup') return { type: 'backup', snapshot: await fromLegacy(obj.data) }
  const docs = parse(z.array(zDoc), obj.data.docs, 'docs') as Doc[]
  for (const [i, d] of docs.entries()) {
    check(!obj.data.docs[i].raw && d.public, 'Els paquets compartits no poden incloure originals.')
    check(d.hash === (await sha256(JSON.stringify(obj.data.docs[i].parts))), BAD)
  }
  return {
    type: 'share',
    data: {
      docs,
      bank: parse(z.array(zRawQuestion), obj.data.bank, 'bank') as unknown as Question[],
      modules: parse(z.array(z.object({ code: z.string(), name: z.string() })), obj.data.modules, 'modules'),
      services: parse(z.array(zServiceContent), obj.data.services ?? [], 'services'),
      agenda: parse(z.array(zAgenda.omit({ id: true, shared: true })), obj.data.agenda ?? [], 'agenda'),
    },
  }
}

/** Paquet de temari. Manté el format IntegraTest/1 perquè la versió 2 el pugui obrir. */
export async function createShare(study: Study, sel: { docs: string[]; services: LocalService[]; agenda: AgendaItem[] }) {
  const docs = await Promise.all(
    study.docs.filter((d) => sel.docs.includes(d.id) && d.public).map(async ({ id, title, version, code, parts, license, author, refs, date }) => ({
      id, title, version, code, parts, license, author, refs, date, hash: await sha256(JSON.stringify(parts)), tags: 'Compartit', unit: '', public: true,
    })),
  )
  check(docs.length || sel.services.length || sel.agenda.length, 'Tria algun element per compartir.')
  const bank = study.bank.filter((q) => q.public && q.state === 'active' && docs.some((d) => d.id === q.doc)).map((q) => cleanQuestion(q, q.id))
  const data = {
    docs, bank,
    modules: study.modules.filter((m) => docs.some((d) => d.code === m.code)).map(({ code, name }) => ({ code, name })),
    services: sel.services.map(({ id: _i, date: _d, fromGroup: _g, ...s }) => s),
    agenda: sel.agenda.map(({ title, date, code }) => ({ title, date, code })),
  }
  const json = JSON.stringify({ format: 'IntegraTest/1', type: 'share', data, sha256: await sha256(JSON.stringify(data)) }, null, 2)
  return new Blob([json], { type: 'application/json' })
}

export async function mergeShare(pid: string, study: Study, local: LocalService[], data: ShareData) {
  const docs: Doc[] = []
  for (const d of data.docs) {
    const old = study.docs.find((x) => x.id === d.id)
    if (old) check(JSON.stringify(old.parts) === JSON.stringify(d.parts), 'Hi ha un document amb el mateix identificador i contingut diferent.')
    else docs.push({ ...d, public: false })
  }
  const allDocs = [...study.docs, ...docs]
  const questions: Question[] = []
  for (const raw of data.bank) {
    const q = cleanQuestion(raw)
    check(data.docs.some((d) => d.id === q.doc), BAD)
    validateQuestion(q, allDocs)
    if (![...study.bank, ...questions].some((t) => similar(t.ask, q.ask))) questions.push(q)
  }
  const modules = data.modules.filter((m) => !study.modules.some((x) => x.code === m.code)).map((m) => ({ ...m, id: m.code, hours: 0, work: 0, refs: [], units: [], ra: [] }))
  check(allDocs.every((d) => [...study.modules, ...modules].some((m) => m.code === d.code)), BAD)
  const services = (data.services || []).filter((s) => !local.some((x) => x.title === s.title && x.town === s.town))
    .map((s) => ({ ...s, id: uid(), date: Date.now(), fromGroup: true })) as LocalService[]
  const agenda = (data.agenda || []).map((a) => ({ ...a, id: uid() }))
  await db.transaction('rw', [db.docs, db.questions, db.modules, db.services, db.agenda], async () => {
    await putAll('docs', pid, docs)
    await putAll('questions', pid, questions)
    await putAll('modules', pid, modules)
    await putAll('services', pid, services)
    await putAll('agenda', pid, agenda)
  })
  return { docs: docs.length, questions: questions.length, services: services.length, agenda: agenda.length }
}

/** Perfils de la versió 2 al mateix navegador i origen. No es modifiquen. */
export async function findLegacyProfiles(): Promise<{ name: string; data: unknown }[]> {
  if (!indexedDB.databases) return []
  const list = await indexedDB.databases()
  if (!list.some((d) => d.name === 'IntegraTest1')) return []
  const conn = await new Promise<IDBDatabase>((ok, no) => {
    const r = indexedDB.open('IntegraTest1')
    r.onsuccess = () => ok(r.result)
    r.onerror = () => no(r.error)
  })
  try {
    if (!conn.objectStoreNames.contains('profiles')) return []
    const store = conn.transaction('profiles').objectStore('profiles')
    const all = await new Promise<[string, unknown][]>((ok, no) => {
      const out: [string, unknown][] = []
      const r = store.openCursor()
      r.onsuccess = () => { const c = r.result; if (c) { out.push([String(c.key), c.value]); c.continue() } else ok(out) }
      r.onerror = () => no(r.error)
    })
    return all.filter(([k]) => !k.startsWith('n:')).map(([, data]) => ({ name: (data as { settings?: { name?: string } })?.settings?.name || '', data }))
  } finally { conn.close() }
}
export type { Note }
