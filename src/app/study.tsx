import { useLiveQuery } from 'dexie-react-hooks'
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react'
import { db, newProfile, one, type Profile, type ProfileTables, rows, type TableName } from '@/data/db'
import { BUILTIN_BANK, BUILTIN_DOCS, MODULES } from '@/domain/content'
import { blockedParts } from '@/domain/quiz'
import type { Doc, Module, Part, Question, Study } from '@/domain/types'

const KEY = 'integratest3-perfil'

export interface StudyContext extends Study {
  pid: string
  profile: Profile
  blocked: Set<string>
  doc: (id: string) => Doc | undefined
  docOfPart: (id: string) => Doc | undefined
  part: (id: string) => Part | undefined
  question: (id: string) => Question | undefined
  moduleName: (code: string) => string
  moduleOptions: [string, string][]
  isActive: (q: Question) => boolean
  switchProfile: (id: string) => void
}
const Context = createContext<StudyContext | null>(null)

async function initialProfile() {
  const stored = localStorage.getItem(KEY)
  if (stored && (await db.profiles.get(stored))) return stored
  const first = await db.profiles.orderBy('id').first()
  if (first) return first.id
  // Transacció per evitar dos perfils si s’obren dues pestanyes alhora.
  return db.transaction('rw', db.profiles, async () => {
    const existing = await db.profiles.toCollection().first()
    if (existing) return existing.id
    const p = newProfile('Estudiant')
    await db.profiles.add(p)
    return p.id
  })
}

export function StudyProvider({ children, fallback }: { children: ReactNode; fallback: (error?: unknown) => ReactNode }) {
  const [pid, setPid] = useState<string>()
  const [error, setError] = useState<unknown>()
  useEffect(() => { initialProfile().then(setPid, setError) }, [])
  useEffect(() => { if (pid) localStorage.setItem(KEY, pid) }, [pid])

  const data = useLiveQuery(async () => {
    if (!pid) return undefined
    const [profile, docs, questions, conflicts, flags, repeats, modules] = await Promise.all([
      db.profiles.get(pid), rows('docs', pid), rows('questions', pid), rows('conflicts', pid), rows('flags', pid), rows('repeats', pid), rows('modules', pid),
    ])
    return { pid, profile, docs, questions, conflicts, flags, repeats, modules }
  }, [pid])

  const value = useMemo<StudyContext | null>(() => {
    if (!data?.profile || data.pid !== pid) return null
    const { profile, conflicts } = data
    // Una fila del perfil amb el mateix id substitueix el contingut de sèrie.
    const ownDocs = new Set(data.docs.map((d) => d.id))
    const ownQuestions = new Set(data.questions.map((q) => q.id))
    const docs = [...data.docs.sort((a, b) => b.date.localeCompare(a.date)), ...BUILTIN_DOCS.filter((d) => !ownDocs.has(d.id))]
    const bank = [...data.questions, ...BUILTIN_BANK.filter((q) => !ownQuestions.has(q.id))]
    const modules: Module[] = [...MODULES, ...data.modules].map((m) => ({ ...m, alias: profile.moduleMeta[m.code]?.alias || '', year: profile.moduleMeta[m.code]?.year || '' }))
    const byDoc = new Map(docs.map((d) => [d.id, d]))
    const byPart = new Map(docs.flatMap((d) => d.parts.map((p) => [p.id, { d, p }] as const)))
    const byQuestion = new Map(bank.map((q) => [q.id, q]))
    const byCode = new Map(modules.map((m) => [m.code, m]))
    const blocked = blockedParts(conflicts)
    const moduleName = (code: string) => byCode.get(code)?.alias || byCode.get(code)?.name || code
    return {
      pid, profile, docs, bank, modules, conflicts, blocked, moduleName,
      flags: data.flags.map((f) => f.id),
      repeat: Object.fromEntries(data.repeats.map((r) => [r.id, r])),
      doc: (id) => byDoc.get(id),
      docOfPart: (id) => byPart.get(id)?.d,
      part: (id) => byPart.get(id)?.p,
      question: (id) => byQuestion.get(id),
      moduleOptions: modules.map((m) => [m.code, `${m.code.length > 5 ? '' : `${m.code} · `}${moduleName(m.code)}`]),
      isActive: (q) => q.state === 'active' && !blocked.has(q.part),
      switchProfile: setPid,
    }
  }, [data, pid])

  useEffect(() => {
    if (data?.profile) document.documentElement.style.fontSize = `${data.profile.settings.size}%`
  }, [data?.profile])

  if (!value) return fallback(error)
  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useStudy() {
  const c = useContext(Context)
  if (!c) throw Error('Falta StudyProvider')
  return c
}

/** Files del perfil actual, actualitzades en directe. */
export function useRows<K extends TableName>(table: K): ProfileTables[K][] | undefined {
  const { pid } = useStudy()
  return useLiveQuery(() => rows(table, pid), [table, pid])
}
export function useOne<K extends TableName>(table: K, id: string): ProfileTables[K] | null | undefined {
  const { pid } = useStudy()
  return useLiveQuery(async () => (await one(table, pid, id)) ?? null, [table, pid, id])
}
export function useHistory() {
  const list = useRows('sessions')
  return useMemo(() => {
    if (!list) return undefined
    return { active: list.find((s) => !s.end), history: list.filter((s) => s.end).sort((a, b) => b.end - a.end) }
  }, [list])
}
