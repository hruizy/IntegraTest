import recull from '../content/recull.json'
import serveis from '../content/serveis.json'
import study from '../content/study.json'
import type { Doc, Module, Question, Source } from './types'

export const MODULES = study.modules as unknown as Module[]
export const SOURCES = study.sources as unknown as Source[]
export const BUILTIN_DOCS = study.docs as unknown as Doc[]
export const BUILTIN_BANK = study.bank as unknown as Question[]
export const builtinDoc = new Map(BUILTIN_DOCS.map((d) => [d.id, d]))
export const builtinQuestion = new Map(BUILTIN_BANK.map((q) => [q.id, q]))

export interface ServiceRow {
  id: string
  town: string
  title: string
  who: string
  what: string
  how: string
  contact: string
  sources: [string, string][]
  kind?: string
  people?: string
  needs?: string
  via?: string
  note?: string
  alert?: string
}
export const RECULL_ROWS = recull.rows as unknown as ServiceRow[]
export const RECULL_CHECKS = recull.checks as unknown as Record<string, [string, string]>
export const WEB_ROWS = serveis as unknown as ServiceRow[]
