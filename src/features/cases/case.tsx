import { Link, useParams } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, Check, FileText, Plus, Search, X } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAutosave } from '@/app/autosave'
import { attempt, date } from '@/app/lib'
import { useGo } from '@/app/param'
import { useOne, useStudy } from '@/app/study'
import { SaveStatus } from '@/components/save-status'
import { Badge, Button, Callout, Card, cn, Disclosure, Empty, Field, Input, Segmented, Textarea } from '@/components/ui/core'
import { Dialog } from '@/components/ui/dialog'
import { put } from '@/data/db'
import {
  type Attempt, caseById, caseDocument, type CaseStudy, choices, DECISION_STEPS, decisionOf, decisionScore, FIELDS, hasEvidence, RUBRIC, selfScore, STAGES,
} from '@/domain/cases'
import { findServices, plainText, type Service, towns } from '@/domain/resources'
import { DAY } from '@/domain/text'
import { createNote } from '../documents/store'
import { Route } from '../resources/orient'
import { Contact, ServiceDialog, useServices } from '../resources/service'
import { useNewAttempt } from './cases'

export default function CasePage() {
  const { t } = useTranslation()
  const { id } = useParams({ strict: false }) as { id: string }
  const row = useOne('attempts', id)
  const c = row && caseById(row.case)
  if (row === undefined) return null
  if (!row || !c) return <Empty title={t('Aquest intent ja no hi és')} action={<Button asChild><Link to="/practica/casos">{t('Tots els casos')}</Link></Button>} />
  return <CaseLab key={row.id} initial={row} c={c} />
}

function CaseLab({ initial, c }: { initial: Attempt; c: CaseStudy }) {
  const { t } = useTranslation()
  const { pid } = useStudy()
  const [s, setS] = useState(initial)
  const { state, change, flush } = useAutosave<Attempt>((v) => put('attempts', pid, v))
  const update = (patch: Partial<Attempt>) => { const next = { ...s, ...patch }; setS(next); change(next) }
  const note = (key: string, value: string) => update({ notes: { ...s.notes, [key]: value } })
  const begin = useNewAttempt()
  const blocked = DECISION_STEPS.includes(s.step) && !Number.isInteger(s.decisions[s.step])
  const move = (step: number) => { update({ step }); window.scrollTo(0, 0) }
  const reached = (i: number) => i <= s.step || DECISION_STEPS.filter((d) => d < i).every((d) => Number.isInteger(s.decisions[d]))
  const field = (i: number) => {
    const [key, label] = FIELDS[i]
    return <Field key={key} label={t(label)}>{(id) => <Textarea id={id} value={s.notes[key] || ''} onChange={(e) => note(key, e.target.value)} />}</Field>
  }
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-3 flex items-center justify-between gap-3"><Button asChild variant="ghost" size="sm" className="-ml-2"><Link to="/practica/casos"><ArrowLeft />{t('Casos pràctics')}</Link></Button><SaveStatus state={state} /></div>
      <h1 className="text-[1.75rem] font-bold sm:text-4xl">{c.title}</h1>
      <p className="mt-2"><Badge>{towns[c.place]}</Badge></p>
      <p className="mt-3 text-[1.05rem]">{c.story}</p>
      <ol className="no-scrollbar my-6 flex gap-1.5 overflow-x-auto">
        {STAGES.map((label, i) => (
          <li key={label} className="min-w-max flex-1">
            <button type="button" disabled={!reached(i)} aria-current={i === s.step ? 'step' : undefined} onClick={() => move(i)}
              className={cn('w-full border-t-4 pt-2 pr-2 text-left text-sm font-semibold disabled:cursor-default', i === s.step ? 'border-brand' : i < s.step ? 'border-brand/50 text-soft' : 'border-line text-soft')}>{i + 1}. {t(label)}</button>
          </li>
        ))}
      </ol>

      {s.step > 0 && (
        <Disclosure key={`i${s.step}`} className="mb-4" title={t('Què ha dit la persona')} open={s.step === 1}>
          <p>{s.extra ? `${c.context} ${c.support}` : decisionOf(s, c, 0)?.response}</p>
          {s.notes.interview && <p className="mt-2 whitespace-pre-wrap text-soft">{s.notes.interview}</p>}
        </Disclosure>
      )}
      <Card className="space-y-5">
        {s.step === 0 && <><h2 className="text-xl font-bold">{t('Com comences l’entrevista?')}</h2><Decision s={s} c={c} update={update} />
          {Number.isInteger(s.decisions[0]) && !s.extra && <Button onClick={() => update({ extra: true })}><Plus />{t('Fes una altra pregunta oberta')}</Button>}
          {s.extra && <Callout>{c.context} {c.support}</Callout>}
          <Field label={t('Què vols recordar de l’entrevista?')}>{(id) => <Textarea id={id} value={s.notes.interview || ''} onChange={(e) => note('interview', e.target.value)} />}</Field></>}
        {s.step === 1 && <><h2 className="text-xl font-bold">{t('Què en saps i què et falta saber?')}</h2>{field(0)}{field(1)}</>}
        {s.step === 2 && <><h2 className="text-xl font-bold">{t('Acorda un objectiu SMART')}</h2>{[2, 3, 4, 5, 6].map(field)}</>}
        {s.step === 3 && <><h2 className="text-xl font-bold">{t('Com fareu el primer pas?')}</h2><Decision s={s} c={c} update={update} /><Services s={s} c={c} update={update} />{field(7)}{field(8)}</>}
        {s.step === 4 && <><h2 className="text-xl font-bold">{t('Ha passat un temps')}</h2><Callout tone="peach">{s.decisions[3] === 1 && `${t('Cal recuperar l’acord de la persona abans de continuar.')} `}{c.change}</Callout><Decision s={s} c={c} update={update} />{field(9)}</>}
        {s.step === 5 && <Review s={s} c={c} update={update} flush={flush} />}
      </Card>
      <div data-bar className="sticky bottom-20 z-10 mt-5 flex items-center justify-between gap-2 rounded-2xl border border-line bg-surface/95 p-2 shadow-lg backdrop-blur-md lg:bottom-4">
        <Button variant="ghost" disabled={!s.step} onClick={() => move(s.step - 1)}><ArrowLeft />{t('Anterior')}</Button>
        {blocked && <span className="hidden text-sm text-soft sm:block">{t('Tria una actuació per continuar')}</span>}
        {s.step < 5 ? <Button variant="primary" disabled={blocked} onClick={() => move(s.step + 1)}>{t('Continua')}<ArrowRight /></Button> : <Button onClick={() => begin(s.case)}>{t('Torna a provar-ho')}</Button>}
      </div>
    </div>
  )
}
type StepProps = { s: Attempt; c: CaseStudy; update: (p: Partial<Attempt>) => void }

function Decision({ s, c, update }: StepProps) {
  const chosen = s.decisions[s.step]
  const { t } = useTranslation()
  const done = Number.isInteger(chosen)
  return (
    <div className="space-y-2.5" role="group" aria-label={t('Actuacions')}>
      {choices(c, s.step).map((o, i) => {
        const on = chosen === i
        if (done && !on) return null
        return (
          <div key={o.label} className={cn('rounded-2xl border-2', on ? 'border-brand' : 'border-line')}>
            <button type="button" aria-pressed={on} disabled={done} onClick={() => update({ decisions: { ...s.decisions, [s.step]: i } })} className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left font-medium">
              <span className={cn('grid size-6 shrink-0 place-items-center rounded-full border-2', on ? 'border-brand bg-brand text-on-brand' : 'border-field')}>{on && <Check className="size-4" aria-hidden />}</span>{o.label}
            </button>
            {on && <div className="space-y-2 border-t border-line px-4 py-3" role="status"><p>«{o.response}»</p><p className={cn('rounded-xl px-3 py-2 text-[0.95rem]', o.points === 2 ? 'bg-good text-on-good' : o.points ? 'bg-warn text-on-warn' : 'bg-bad text-on-bad')}>{o.feedback}</p></div>}
          </div>
        )
      })}
    </div>
  )
}

function Services({ s, c, update }: StepProps) {
  const { t } = useTranslation()
  const all = useServices()
  const [picking, setPicking] = useState(false)
  const [open, setOpen] = useState('')
  const [query, setQuery] = useState('')
  const toggle = (id: string) => update({ links: s.links.includes(id) ? s.links.filter((x) => x !== id) : [...s.links, id] })
  const button = (r: Service) => { const on = s.links.includes(r.id); return <Button size="sm" variant={on ? 'tint' : 'secondary'} aria-pressed={on} aria-label={`${on ? t('Al pla') : t('Afegeix al pla')} · ${r.title}`} onClick={() => toggle(r.id)}>{on ? <Check /> : <Plus />}{on ? t('Al pla') : t('Afegeix al pla')}</Button> }
  return (
    <section>
      <h3 className="mb-2 font-bold">{t('Serveis per contrastar')}</h3>
      <ul className="mb-3 space-y-2">
        {s.links.map((id) => all.find((r) => r.id === id)).filter((r) => !!r).map((r) => (
          <li key={r.id} className="flex items-start gap-2 rounded-2xl bg-sunken py-2 pr-1 pl-4"><div className="min-w-0 flex-1 py-1"><button type="button" className="text-left font-semibold underline-offset-4 hover:underline" onClick={() => setOpen(r.id)}>{r.title}</button><p className="text-sm"><Contact text={r.contact} /></p></div>
            <Button size="icon" variant="ghost" aria-label={t('Treu «{{title}}»', { title: r.title })} onClick={() => toggle(r.id)}><X /></Button></li>
        ))}
      </ul>
      <Button onClick={() => setPicking(true)}><Search />{t('Cerca serveis a {{town}}', { town: towns[c.place] })}</Button>
      {picking && (
        <Dialog open wide onClose={() => setPicking(false)} title={t('Serveis per a aquest cas')} footer={<Button variant="primary" onClick={() => setPicking(false)}>{t('Torna al cas')}</Button>}>
          <Input type="search" aria-label={t('Cerca un altre recurs')} placeholder={t('Cerca un altre recurs')} value={query} onChange={(e) => setQuery(e.target.value)} />
          {query.trim() ? (
            <ul className="space-y-2">{findServices({ q: query, town: c.place }, all).slice(0, 12).map(([r]) => <li key={r.id} className="flex items-center gap-3 rounded-2xl border border-line p-3"><button type="button" className="min-w-0 flex-1 text-left font-semibold underline-offset-4 hover:underline" onClick={() => setOpen(r.id)}>{r.title}</button>{button(r)}</li>)}</ul>
          ) : <Route ctx={{ town: c.place, areas: c.needs, tags: c.tags }} action={button} />}
        </Dialog>
      )}
      {open && <ServiceDialog id={open} onClose={() => setOpen('')} onOpen={setOpen} extra={button} />}
    </section>
  )
}

function Review({ s, c, update, flush }: StepProps & { flush: () => Promise<void> }) {
  const { t } = useTranslation()
  const { pid } = useStudy()
  const go = useGo()
  const all = useServices()
  const total = selfScore(s)
  const exportAs = (template: number) => attempt(async () => {
    await flush()
    const { title, html } = caseDocument(s, template, s.links.map((id) => all.find((r) => r.id === id)).filter((r) => !!r).map((r) => ({ title: r.title, text: plainText(r) })))
    go(`/documents/nota/${await createNote(pid, title, html)}`)
  })
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <h2 className="mr-auto text-xl font-bold">{t('Revisa el teu treball')}</h2>
        <p className="text-soft">{t('Decisions')} <strong className="text-ink tabular-nums">{decisionScore(s, c)}/6</strong></p>
        <p className="text-soft" role="status">{t('Autoavaluació')} <strong className="text-ink tabular-nums">{total === null ? '—' : `${total}/${RUBRIC.length * 2}`}</strong></p>
      </div>
      <ul className="space-y-2">{DECISION_STEPS.map((step) => { const a = decisionOf(s, c, step); return <li key={step}><strong>{t(STAGES[step])} · {a?.points ?? 0}/2</strong> <span className="text-soft">{a?.feedback}</span></li> })}</ul>
      <Callout><strong>{t('Per comparar amb el teu pla')}</strong><p>{c.risk} {c.asset}</p><p className="mt-1">{t('Un objectiu possible')}: {c.goal}</p></Callout>
      {RUBRIC.map((r, i) => (
        <section key={r.title} className="rounded-2xl bg-sunken p-4">
          <h3 className="flex items-center gap-2 font-bold">{t(r.title)}{!hasEvidence(s, i) && <Badge tone="warn">{t('Falten camps')}</Badge>}</h3>
          <p className="text-[0.95rem]">{t(r.hint)}</p>
          <Disclosure className="my-3" title={t('El que has escrit')}><dl className="space-y-2">{r.fields.map((n) => <div key={n}><dt className="text-sm font-semibold text-soft">{t(FIELDS[n][1])}</dt><dd className="whitespace-pre-wrap">{s.notes[FIELDS[n][0]] || t('Pendent')}</dd></div>)}</dl></Disclosure>
          <Segmented label={t(r.title)} className="bg-surface" value={s.ratings[i] ?? ''} onChange={(v) => update({ ratings: { ...s.ratings, [i]: v } })} options={[['0', t('Cal millorar')], ['1', t('En procés')], ['2', t('Assolit')]]} />
        </section>
      ))}
      <Callout>{t('La puntuació orienta la pràctica. Contrasta-la amb el professorat.')} {t('Pots tornar-hi el {{date}}.', { date: date(s.date + 7 * DAY) })}</Callout>
      <div className="flex flex-wrap gap-2"><Button variant="primary" onClick={() => exportAs(1)}><FileText />{t('Crea l’informe')}</Button><Button onClick={() => exportAs(3)}><FileText />{t('Crea el pla d’intervenció')}</Button><Button asChild variant="ghost"><Link to="/estudi/temari/$id" params={{ id: `it${c.module}` }}>{t('Consulta el temari')}</Link></Button></div>
    </>
  )
}
