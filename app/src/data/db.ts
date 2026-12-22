import Dexie, { type Table } from 'dexie'
import type { Attempt } from '@/domain/cases'
import type { LocalService } from '@/domain/resources'
import type { Conflict, Doc, Module, Plan, Question, Repeat, Session } from '@/domain/types'

export interface Settings {
  centre: string
  year: string
  plan: string
  /** Mida de lletra en percentatge. */
  size: number
  caliHide?: boolean
  caliQuiet?: boolean
  caliStill?: boolean
}
export interface ClassAccount { id: string; name: string; role: 'admin' | 'member'; origin: string }
export interface Profile {
  id: string
  name: string
  created: number
  settings: Settings
  dictionary: string[]
  /** Nom local i curs de cada mòdul. */
  moduleMeta: Record<string, { alias: string; year: string }>
  classAccount?: ClassAccount
  lastBackup?: number
}
export interface CardProgress extends Repeat { id: string }
export interface RepeatRow extends Repeat { id: string }
export interface AgendaItem { id: string; title: string; date: string; code: string; shared?: string }
export interface Essay { id: string; ask: string; quote: string; answer: string; rating: string; at: number }
export interface Note { id: string; title: string; html: string; updated: number }
export type ShapeKind = 'pen' | 'erase' | 'line' | 'arrow' | 'rect' | 'ellipse' | 'text' | 'image'
export interface Shape {
  kind: ShapeKind
  x: number
  y: number
  w: number
  h: number
  color?: string
  width?: number
  points?: [number, number][]
  text?: string
  src?: string
}
export interface Drawing { id: string; title: string; objects: Shape[]; updated: number }
export interface Favorite { id: string; folder: string }
export interface ServiceMeta { id: string; verified?: number; issue?: string }
export interface UploadJob {
  id: string
  /** Material que s’actualitza, buit si és nou. */
  target: string
  revision: number
  doc: string
  owner: string
  title: string
  topic: string
  code: string
  error?: string
}
export interface StoredFile { id: string; blob: Blob }
export type Row<T> = T & { pid: string }

/** Taules amb una fila per element i clau [perfil + id]. */
export interface ProfileTables {
  docs: Doc
  files: StoredFile
  questions: Question
  plans: Plan
  sessions: Session
  repeats: RepeatRow
  cards: CardProgress
  flags: { id: string }
  conflicts: Conflict
  agenda: AgendaItem
  attempts: Attempt
  essays: Essay
  notes: Note
  drawings: Drawing
  services: LocalService
  favorites: Favorite
  serviceMeta: ServiceMeta
  modules: Module & { id: string }
  queue: UploadJob
}
export type TableName = keyof ProfileTables
export const TABLES: TableName[] = [
  'docs', 'files', 'questions', 'plans', 'sessions', 'repeats', 'cards', 'flags', 'conflicts', 'agenda', 'attempts', 'essays',
  'notes', 'drawings', 'services', 'favorites', 'serviceMeta', 'modules', 'queue',
]

type Tables = { [K in TableName]: Table<Row<ProfileTables[K]>, [string, string]> }

class Database extends Dexie {
  profiles!: Table<Profile, string>
  constructor() {
    super('integratest3')
    const keyed = Object.fromEntries(TABLES.map((t) => [t, t === 'sessions' ? '[pid+id], pid, [pid+end]' : '[pid+id], pid']))
    this.version(1).stores({ profiles: 'id', ...keyed })
  }
}
export const db = new Database() as Database & Tables

export const strip = <T>({ pid: _pid, ...rest }: Row<T>) => rest as unknown as T
export const rows = async <K extends TableName>(table: K, pid: string): Promise<ProfileTables[K][]> =>
  (await (db[table] as Table<Row<ProfileTables[K]>>).where('pid').equals(pid).toArray()).map((r) => strip(r))
export const one = async <K extends TableName>(table: K, pid: string, id: string): Promise<ProfileTables[K] | undefined> => {
  const row = await (db[table] as Table<Row<ProfileTables[K]>>).get([pid, id] as never)
  return row && strip(row)
}
export const put = <K extends TableName>(table: K, pid: string, value: ProfileTables[K]) =>
  (db[table] as Table<Row<ProfileTables[K]>>).put({ ...value, pid } as Row<ProfileTables[K]>)
export const putAll = <K extends TableName>(table: K, pid: string, values: ProfileTables[K][]) =>
  (db[table] as Table<Row<ProfileTables[K]>>).bulkPut(values.map((v) => ({ ...v, pid }) as Row<ProfileTables[K]>))
export const remove = (table: TableName, pid: string, id: string) => (db[table] as Table).delete([pid, id])

export const newProfile = (name: string): Profile => ({
  id: crypto.randomUUID(),
  name,
  created: Date.now(),
  settings: { centre: '', year: '2026-2027', plan: 'Catalunya · SCC0 · desplegament 2024 (provisional)', size: 100 },
  dictionary: [],
  moduleMeta: {},
})

export async function deleteProfile(pid: string) {
  await db.transaction('rw', [db.profiles, ...TABLES.map((t) => db[t] as Table)], async () => {
    for (const t of TABLES) await (db[t] as Table).where('pid').equals(pid).delete()
    await db.profiles.delete(pid)
  })
  try { localStorage.removeItem(`integratest3.classe.${pid}`) } catch { /* sense emmagatzematge */ }
}
