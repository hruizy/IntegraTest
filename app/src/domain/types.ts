export const LEVELS = ['Fàcil', 'Mitjana', 'Difícil'] as const
export type Level = (typeof LEVELS)[number]
export type QuestionState = 'active' | 'pending' | 'hold' | 'retired'

export interface Module {
  code: string
  name: string
  alias?: string
  year?: string
  hours: number
  work: number
  src?: number
  refs: number[]
  units: string[]
  ra: [string, string][]
}
/** [títol, url, versió, llicència, codi de mòdul] */
export type Source = [string, string, string, string?, string?]

export interface Part {
  id: string
  title: string
  body: string
  origin?: string
}
export interface GroupRef {
  origin: string
  id: string
  revision: number
}
export interface Doc {
  id: string
  code: string
  title: string
  parts: Part[]
  version: string
  author: string
  date: string
  license: string
  refs: number[]
  public: boolean
  tags: string
  unit: string
  hash: string
  url?: string
  filename?: string
  old?: boolean
  extracted?: Part[]
  warnings?: string[]
  personalNote?: string
  group?: GroupRef
  /** L’original es desa a la taula de fitxers amb el mateix id. */
  hasFile?: boolean
}
export interface Option {
  id: string
  label: string
  why: string
}
export interface Question {
  id: string
  doc: string
  part: string
  code: string
  version: string
  topic: string
  goal: string
  level: Level
  ask: string
  quote: string
  opts: Option[]
  key: string
  state: QuestionState
  review: string
  issues: string
  public: boolean
  extra?: boolean
}
export type PlanLevel = Level | 'Totes'
export interface Plan {
  id: string
  name: string
  date: string
  codes: string[]
  parts: { id: string; w: number }[]
  excluded: string[]
  focus: string
  count: number
  level: PlanLevel
  minutes: number
  penalty: number
  floor: number
  general: boolean
  expand: boolean
  review: '' | 'errors' | 'flags' | 'due'
  topic?: string
  adaptive?: boolean
  retry?: boolean
}
export interface Result {
  ok: number
  fail: number
  blank: number
  n: number
  grade: string
}
export interface Change {
  index: number
  decision: 'Comentari' | 'Anul·lada' | 'Correcció'
  reason: string
  before: Result
  after: Result
  time: number
  previous: Question
}
export interface Session {
  id: string
  qs: Question[]
  plan: Plan
  mode: 'practice' | 'exam'
  at: number
  answers: Record<string, string>
  void: string[]
  left: number | null
  seen?: string[]
  /** 0 mentre la sessió és oberta. */
  end: number
  result?: Result
  original?: Omit<Session, 'original'>
  changes?: Change[]
}
export interface Repeat {
  wrong?: boolean
  streak: number
  due: number
}
export interface Conflict {
  id: string
  ids: [string, string] | string[]
  reason: string
  resolution: string
}
/** Vista combinada del contingut de sèrie i el del perfil. */
export interface Study {
  modules: Module[]
  docs: Doc[]
  bank: Question[]
  conflicts: Conflict[]
  flags: string[]
  repeat: Record<string, Repeat>
}
