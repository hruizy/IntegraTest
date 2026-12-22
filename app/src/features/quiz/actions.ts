import { useTranslation } from 'react-i18next'
import { attempt } from '@/app/lib'
import { useGo } from '@/app/param'
import { type StudyContext, useStudy } from '@/app/study'
import { confirm } from '@/components/ui/dialog'
import { db, one, put, putAll, remove, rows } from '@/data/db'
import { zRawQuestion } from '@/data/schemas'
import {
  adaptive, blockedParts, checkPlan, cleanQuestion, createSession, defaultPlan, draw, nextRepeat, score, validateQuestion,
} from '@/domain/quiz'
import { check, similar, UserError } from '@/domain/text'
import type { Plan, Question, QuestionState, Session } from '@/domain/types'

/** Comença una sessió si no n’hi ha cap d’oberta. */
export function useStart() {
  const study = useStudy()
  const go = useGo()
  const { t } = useTranslation()
  return (input: Plan, mode: Session['mode'], questions?: Question[]) => attempt(async () => {
    check(input.general || input.parts.length || questions, 'Selecciona almenys un apartat o tria pràctica general.')
    checkPlan(input)
    const plan = { ...input, name: input.name || planName(study, input) }
    const all = await rows('sessions', study.pid)
    if (all.some((s) => !s.end)) {
      if (await confirm({ title: t('Ja tens una sessió en pausa'), body: t('Acaba-la abans de començar-ne una altra.'), action: t('Reprèn la sessió') })) go('/sessio')
      return
    }
    const qs = questions || (plan.adaptive ? adaptive(study, all, plan) : draw(study, plan))
    check(qs.length, 'No hi ha preguntes disponibles amb aquests filtres. Canvia’ls o afegeix preguntes.')
    await put('sessions', study.pid, createSession(qs, plan, mode))
    go('/sessio')
  })
}
export const planName = (study: StudyContext, p: Plan) =>
  p.topic || (p.general ? 'Pràctica general' : p.parts.length === 1 ? study.part(p.parts[0].id)?.title : p.codes.length === 1 ? study.moduleName(p.codes[0]) : '') || 'Selecció de temari'
export const quickPlan = (): Plan => ({ ...defaultPlan(), name: 'Pràctica general', general: true })
export const REVIEW_NAMES = { errors: 'Revisa errors i omissions', flags: 'Marcades', due: 'Repàs espaiat' } as const
export const reviewPlan = (review: keyof typeof REVIEW_NAMES): Plan => ({ ...defaultPlan(), level: 'Totes', review, general: true, name: REVIEW_NAMES[review] })

/** Modifica la sessió dins d’una transacció perquè el rellotge i les respostes no es trepitgin. */
export const mutateSession = (pid: string, id: string, fn: (s: Session) => void) =>
  db.transaction('rw', db.sessions, async () => {
    const s = await one('sessions', pid, id)
    if (!s || s.end) return
    fn(s)
    await put('sessions', pid, s)
  })

export async function finishSession(pid: string, id: string) {
  await db.transaction('rw', [db.sessions, db.repeats], async () => {
    const s = await one('sessions', pid, id)
    if (!s || s.end) return
    s.end = Date.now()
    s.result = score(s)
    for (const q of s.qs) {
      if (s.void.includes(q.id)) continue
      await put('repeats', pid, { id: q.id, ...nextRepeat(await one('repeats', pid, q.id), s.answers[q.id] !== q.key, s.end) })
    }
    await put('sessions', pid, s)
  })
}

/** Suspèn o descarta una pregunta del banc i l’anul·la a la sessió oberta. */
export async function holdQuestion(study: StudyContext, id: string, state: QuestionState, reason: string) {
  const q = study.question(id)
  await db.transaction('rw', [db.questions, db.sessions], async () => {
    if (q) await put('questions', study.pid, { ...q, state, issues: reason })
    for (const s of await rows('sessions', study.pid)) {
      const item = !s.end && s.qs.find((x) => x.id === id)
      if (!item) continue
      item.issues = reason
      if (!s.void.includes(id)) s.void.push(id)
      await put('sessions', study.pid, s)
    }
  })
}
export const toggleFlag = (study: StudyContext, id: string) =>
  study.flags.includes(id) ? remove('flags', study.pid, id) : put('flags', study.pid, { id })

/** Valida un lot de preguntes d’un xat. L’origen és indiferent: només compta el JSON. */
export async function importQuestions(study: StudyContext, text: string, scope?: Plan) {
  let data: { questions?: unknown }
  const body = text.trim().replace(/^```(?:json)?|```$/gi, '')
  try { data = JSON.parse(body.slice(body.indexOf('{'), body.lastIndexOf('}') + 1)) } catch { throw new UserError('El text no és un JSON vàlid. Copia la resposta sencera.') }
  const list = data?.questions
  check(Array.isArray(list), 'Cal un objecte JSON amb «questions».')
  check(list.length, 'Material insuficient o ambigu. No s’han rebut preguntes justificables.')
  check(list.length <= 200, 'Màxim 200 preguntes per lot.')
  if (scope) check(list.length <= scope.count, 'El lot supera el nombre de preguntes demanat.')
  const blocked = blockedParts(study.conflicts)
  const add: Question[] = []
  for (const raw of list) {
    const r = zRawQuestion.safeParse(raw)
    check(r.success, 'Falten camps o la font no correspon a la versió indicada.')
    const q = cleanQuestion(r.data as unknown as Question)
    validateQuestion(q, study.docs)
    if (scope) {
      check(!scope.topic || scope.topic === q.topic, 'El tema no coincideix amb la selecció.')
      check(scope.level === 'Totes' || q.level === scope.level, 'La dificultat no correspon al nivell seleccionat.')
      check(scope.parts.some((p) => p.id === q.part), 'Font exclosa o bloquejada.')
    }
    check(!blocked.has(q.part), 'Font exclosa o bloquejada.')
    check(![...study.bank, ...add].some((x) => similar(x.ask, q.ask)), 'Hi ha una pregunta duplicada o molt semblant.')
    add.push(q)
  }
  await putAll('questions', study.pid, add)
  return add.length
}
