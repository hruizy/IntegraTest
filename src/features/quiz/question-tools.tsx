import { ClipboardPaste, Copy, Download, PenLine } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { attempt, copy, downloadText } from '@/app/lib'
import { useGo } from '@/app/param'
import { useStudy } from '@/app/study'
import { Button, Callout, Check, Disclosure, Field, Input, Select, Textarea } from '@/components/ui/core'
import { Dialog } from '@/components/ui/dialog'
import { put } from '@/data/db'
import { buildPrompt, cleanQuestion, validateQuestion } from '@/domain/quiz'
import { check, similar, uid } from '@/domain/text'
import { LEVELS, type Level, type Plan, type Question } from '@/domain/types'
import { importQuestions } from './actions'
import { levelLabel } from './explain'

/** Escriure preguntes o preparar-les amb un xat extern. */
export function QuestionTools({ plan, open }: { plan: Plan; open?: boolean }) {
  const { t } = useTranslation()
  const study = useStudy()
  const [dialog, setDialog] = useState<'write' | 'paste' | null>(null)
  return (
    <Disclosure title={t('Prepara preguntes noves amb aquests apartats')} open={open}>
      <ol className="mb-4 list-decimal space-y-1 pl-5 text-[0.95rem]">
        <li>{t('Copia les instruccions. Inclouen el text dels apartats triats.')}</li>
        <li>{t('Enganxa-les al xat d’intel·ligència artificial que facis servir.')}</li>
        <li>{t('Torna aquí i enganxa la resposta. Quedarà pendent de la teva revisió.')}</li>
      </ol>
      <div className="flex flex-wrap gap-2">
        <Button variant="tint" onClick={() => attempt(() => copy(buildPrompt(study, plan)))}><Copy />{t('Copia les instruccions')}</Button>
        <Button onClick={() => setDialog('paste')}><ClipboardPaste />{t('Enganxa la resposta')}</Button>
        <Button variant="ghost" onClick={() => attempt(() => downloadText(buildPrompt(study, plan), 'IntegraTest-instruccions.txt'))}><Download />{t('Desa-les en un fitxer')}</Button>
        <Button variant="ghost" onClick={() => setDialog('write')}><PenLine />{t('Escriu-ne una')}</Button>
      </div>
      <p className="mt-3 text-sm text-soft">{t('Comprova que el text no conté dades personals abans de portar-lo a un altre servei.')}</p>
      {dialog === 'paste' && <ImportDialog plan={plan} onClose={() => setDialog(null)} />}
      {dialog === 'write' && <QuestionEditor plan={plan} onClose={() => setDialog(null)} />}
    </Disclosure>
  )
}

export function ImportDialog({ plan, onClose }: { plan?: Plan; onClose: () => void }) {
  const { t } = useTranslation()
  const study = useStudy()
  const go = useGo()
  const [text, setText] = useState('')
  return (
    <Dialog open onClose={onClose} title={t('Importa preguntes')} description={t('Es comproven l’estructura i que cada cita sigui literal. El significat l’has de revisar tu.')}
      footer={<Button variant="primary" disabled={!text.trim()} onClick={() => attempt(async () => {
        const n = await importQuestions(study, text, plan)
        toast.success(t('{{count}} preguntes pendents de revisió.', { count: n }))
        onClose()
        go('/estudi/banc', { estat: 'pending' })
      })}>{t('Valida i desa')}</Button>}>
      <Field label={t('Resposta en format JSON')}>{(id) => <Textarea id={id} className="min-h-52 font-mono text-sm" value={text} onChange={(e) => setText(e.target.value)} placeholder={'{"questions": […]}'} />}</Field>
      <Field label={t('O tria un fitxer')}>{(id) => <Input id={id} type="file" accept=".json,.txt" className="py-2" onChange={(e) => { void e.target.files?.[0]?.text().then(setText) }} />}</Field>
    </Dialog>
  )
}

/** Edita una pregunta existent o n’escriu una de nova a partir d’un pla. */
export function QuestionEditor({ question, plan, onClose }: { question?: Question; plan?: Plan; onClose: () => void }) {
  const { t } = useTranslation()
  const study = useStudy()
  const sources = (plan?.parts || []).map((p): [string, string] => [p.id, `${study.docOfPart(p.id)?.title} · ${study.part(p.id)?.title}`])
  const [part, setPart] = useState(question?.part || sources[0]?.[0] || '')
  const [q, setQ] = useState(() => question || {
    ask: '', quote: '', topic: plan?.topic || study.part(part)?.title || '', goal: '', level: (!plan || plan.level === 'Totes' ? 'Mitjana' : plan.level) as Level, key: 'a', public: false,
    opts: [...'abcd'].map((id) => ({ id, label: '', why: '' })),
  })
  const [reviewed, setReviewed] = useState(false)
  const set = (patch: object) => setQ((x) => ({ ...x, ...patch }))
  const d = study.docOfPart(part)
  const p = study.part(part)

  const save = () => attempt(async () => {
    check(d && p, 'La font d’aquesta pregunta ja no és al dispositiu.')
    const trim = (s: string) => s.trim()
    const next = cleanQuestion({
      ...(q as Question), ask: trim(q.ask), quote: trim(q.quote), topic: trim(q.topic), goal: trim(q.goal), doc: d.id, part, code: d.code, version: d.version,
      opts: q.opts.map((o) => ({ id: o.id, label: trim(o.label), why: trim(o.why) })),
    }, question?.id || uid())
    validateQuestion(next, study.docs)
    check(!study.bank.some((x) => x.id !== next.id && similar(x.ask, next.ask)), 'Hi ha una pregunta duplicada o molt semblant.')
    if (!question) check(!study.blocked.has(part), 'Font exclosa o bloquejada.')
    if (reviewed) { next.state = 'active'; next.review = 'Revisió personal' }
    next.public = q.public
    await put('questions', study.pid, next)
    toast.success(reviewed ? t('Pregunta disponible als tests.') : t('Desada com a pendent al banc.'))
    onClose()
  })
  return (
    <Dialog open wide onClose={onClose} title={question ? t('Revisa la pregunta') : t('Escriu una pregunta')} description={t('Copia una cita exacta i justifica cada opció amb aquest apartat.')} footer={<Button variant="primary" onClick={save}>{t('Desa')}</Button>}>
      {!question && sources.length > 1 && <Field label={t('Font')}>{(id) => <Select id={id} value={part} onChange={(e) => { setPart(e.target.value); if (!plan?.topic) set({ topic: study.part(e.target.value)?.title || '' }) }} options={sources} />}</Field>}
      <Disclosure title={`${d?.title} · ${p?.title}`} open><div className="reading max-h-60 overflow-auto text-[0.95rem]">{p?.body}</div></Disclosure>
      <Field label={t('Enunciat')}>{(id) => <Textarea id={id} value={q.ask} onChange={(e) => set({ ask: e.target.value })} />}</Field>
      <Field label={t('Cita literal')}>{(id) => <Textarea id={id} className="min-h-20" value={q.quote} onChange={(e) => set({ quote: e.target.value })} />}</Field>
      {q.quote.trim() && !p?.body.includes(q.quote.trim()) && <Callout tone="warn">{t('Aquesta cita no apareix tal com està escrita a l’apartat.')}</Callout>}
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t('Tema')}>{(id) => <Input id={id} value={q.topic} onChange={(e) => set({ topic: e.target.value })} />}</Field>
        <Field label={t('Objectiu')}>{(id) => <Input id={id} value={q.goal} onChange={(e) => set({ goal: e.target.value })} />}</Field>
        <Field label={t('Dificultat')}>{(id) => <Select id={id} value={q.level} onChange={(e) => set({ level: e.target.value })} options={LEVELS.map((l): [string, string] => [l, t(levelLabel(l))])} />}</Field>
      </div>
      <fieldset className="space-y-3">
        <legend className="mb-2 font-semibold">{t('Opcions. Marca la correcta.')}</legend>
        {q.opts.map((o, i) => (
          <div key={o.id} className="flex gap-3 rounded-2xl bg-sunken p-3">
            <input type="radio" name="key" className="mt-3 size-5 shrink-0 accent-(--brand)" aria-label={t('L’opció {{n}} és la correcta', { n: i + 1 })} checked={q.key === o.id} onChange={() => set({ key: o.id })} />
            <div className="min-w-0 flex-1 space-y-2">
              <Input aria-label={t('Opció {{n}}', { n: i + 1 })} placeholder={t('Opció {{n}}', { n: i + 1 })} value={o.label} onChange={(e) => set({ opts: q.opts.map((x) => (x.id === o.id ? { ...x, label: e.target.value } : x)) })} />
              <Textarea aria-label={t('Per què? Opció {{n}}', { n: i + 1 })} placeholder={t('Per què?')} className="min-h-16" value={o.why} onChange={(e) => set({ opts: q.opts.map((x) => (x.id === o.id ? { ...x, why: e.target.value } : x)) })} />
            </div>
          </div>
        ))}
      </fieldset>
      <Check label={t('He contrastat les quatre opcions amb l’apartat i vull activar-la.')} hint={t('Si no, quedarà pendent de revisió.')} checked={reviewed} onChange={(e) => setReviewed(e.target.checked)} />
      <Check label={t('Puc compartir aquesta pregunta.')} checked={q.public} onChange={(e) => set({ public: e.target.checked })} />
    </Dialog>
  )
}
