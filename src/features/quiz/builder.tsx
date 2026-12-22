import { ArrowLeft, ArrowRight, BookOpenText, ChevronDown, GraduationCap, RotateCcw, Save, TimerReset, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { attempt, date } from '@/app/lib'
import { useRows, useStudy } from '@/app/study'
import { Badge, Button, Callout, Card, Check, cn, DataTable, Disclosure, Field, Input, PageHeader, Segmented, Select, Textarea } from '@/components/ui/core'
import { put, remove } from '@/data/db'
import { checkPlan, defaultPlan, eligible, RUBRICS } from '@/domain/quiz'
import { type Doc, LEVELS, type Plan, type PlanLevel } from '@/domain/types'
import { planName, useStart } from './actions'
import { SourceDialog } from './explain'
import { getPlan, setPlan as storePlan } from './plan-store'
import { QuestionTools } from './question-tools'

const STEPS = ['Què estudies', 'Com el vols', 'Comença']

export default function Builder() {
  const { t } = useTranslation()
  const study = useStudy()
  const start = useStart()
  const plans = useRows('plans')
  const [step, setStep] = useState(0)
  const [plan, setState] = useState<Plan>(() => {
    // Els apartats esborrats o bloquejats no es poden conservar.
    const p = getPlan()
    return { ...p, parts: p.parts.filter((x) => study.part(x.id)?.body && !study.blocked.has(x.id)) }
  })
  const update = (patch: Partial<Plan>) => setState((p) => {
    const next = { ...p, ...patch }
    if (!next.general) next.codes = [...new Set(next.parts.map((x) => study.docOfPart(x.id)?.code || ''))].filter(Boolean)
    return next
  })
  useEffect(() => storePlan(plan), [plan])
  const pool = useMemo(() => eligible(study, plan), [study, plan])
  const ready = plan.general || plan.parts.length > 0
  const top = useRef<HTMLDivElement>(null)
  const move = (n: number) => { setStep(n); window.scrollTo(0, 0); top.current?.focus({ preventScroll: true }) }
  const load = (p: Plan) => { setState({ ...structuredClone(p), parts: p.parts.filter((x) => study.part(x.id)?.body && !study.blocked.has(x.id)) }); move(2) }

  return (
    <>
      <PageHeader title={t('Crea un test')} actions={ready && <Button variant="ghost" onClick={() => { setState(defaultPlan()); move(0) }}><RotateCcw />{t('Comença de nou')}</Button>} />
      <div ref={top} tabIndex={-1} className="outline-none">
        <ol className="mb-6 grid grid-cols-3 gap-2">
          {STEPS.map((label, i) => (
            <li key={label}>
              <button type="button" disabled={i > 0 && !ready} aria-current={i === step ? 'step' : undefined} onClick={() => move(i)}
                className={cn('w-full border-t-4 pt-2 text-left text-sm font-semibold transition-colors disabled:cursor-default', i <= step ? 'border-brand' : 'border-line text-soft')}>
                <span className="text-soft">{i + 1}.</span> {t(label)}
              </button>
            </li>
          ))}
        </ol>
      </div>

      {step === 0 && (
        <div className="space-y-5">
          {!!plans?.length && (
            <section>
              <h2 className="mb-2 text-sm font-semibold text-soft">{t('Tests desats')}</h2>
              <ul className="flex flex-wrap gap-2">
                {plans.map((p) => (
                  <li key={p.id} className="flex items-center rounded-xl border border-line bg-surface">
                    <button type="button" className="min-h-11 rounded-l-xl px-3.5 text-sm font-semibold hover:bg-sunken" onClick={() => load(p)}>{p.name}{p.date && <span className="font-normal text-soft"> · {date(p.date)}</span>}</button>
                    <button type="button" aria-label={t('Esborra «{{title}}»', { title: p.name })} className="grid size-11 place-items-center rounded-r-xl text-soft hover:bg-bad hover:text-on-bad"
                      onClick={() => attempt(async () => { await remove('plans', study.pid, p.id); toast(t('Test esborrat.'), { action: { label: t('Desfés'), onClick: () => void put('plans', study.pid, p) } }) })}><Trash2 className="size-4" /></button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <Segmented label={t('Abast')} className="sm:inline-flex" value={plan.general ? 'all' : 'parts'} onChange={(v) => update({ general: v === 'all', codes: [], expand: v === 'all' ? false : plan.expand })}
            options={[['parts', t('Trio el temari')], ['all', t('Tot el banc')]]} />
          <PartPicker plan={plan} update={update} />
        </div>
      )}
      {step === 1 && <Settings plan={plan} update={update} />}
      {step === 2 && (
        <div className="space-y-5">
          <Coverage plan={plan} pool={pool} />
          <div className="grid gap-3 sm:grid-cols-2">
            {([['practice', GraduationCap, t('Practica'), t('Veus la solució i la font després de cada resposta.')], ['exam', TimerReset, t('Fes l’examen'), t('Pots canviar les respostes. La correcció arriba al final.')]] as const).map(([mode, Icon, title, text]) => (
              <button key={mode} type="button" disabled={!pool.length} onClick={() => start(plan, mode)}
                className={cn('flex items-start gap-4 rounded-card border-2 p-5 text-left transition-colors disabled:opacity-50', mode === 'practice' ? 'border-brand bg-tint text-on-tint' : 'border-line bg-surface enabled:hover:border-field')}>
                <Icon className="mt-1 size-7 shrink-0" aria-hidden />
                <span><strong className="block font-display text-xl">{title}</strong><span className="opacity-85">{text}</span></span>
              </button>
            ))}
          </div>
          <Disclosure title={t('Desa aquesta selecció per a més endavant')}>
            <form className="grid items-end gap-3 sm:grid-cols-[1fr_12rem_auto]" onSubmit={(e) => {
              e.preventDefault()
              void attempt(async () => {
                checkPlan(plan)
                const saved = { ...plan, name: plan.name.trim() || planName(study, plan) }
                await put('plans', study.pid, saved)
                setState(saved)
                toast.success(t('Test desat.'))
              })
            }}>
              <Field label={t('Nom')}>{(id) => <Input id={id} value={plan.name} placeholder={planName(study, plan)} onChange={(e) => update({ name: e.target.value })} />}</Field>
              <Field label={t('Data (opcional)')}>{(id) => <Input id={id} type="date" value={plan.date} onChange={(e) => update({ date: e.target.value })} />}</Field>
              <Button type="submit"><Save />{t('Desa')}</Button>
            </form>
          </Disclosure>
          {!plan.general && <QuestionTools plan={plan} open={pool.length < plan.count} />}
        </div>
      )}

      <div data-bar className="sticky bottom-20 z-10 mt-6 flex items-center gap-3 rounded-2xl border border-line bg-surface/95 p-2 pl-4 shadow-lg backdrop-blur-md lg:bottom-4">
        <p className="min-w-0 flex-1 text-sm" role="status">
          {ready ? <><strong className="text-base tabular-nums">{pool.length}</strong> {t('preguntes disponibles')}{step > 0 && <span className="text-soft"> · {t('en faràs {{count}}', { count: Math.min(plan.count, pool.length) })}</span>}</> : <span className="text-soft">{t('Marca un mòdul o un apartat')}</span>}
        </p>
        {step > 0 && <Button variant="ghost" onClick={() => move(step - 1)}><ArrowLeft /><span className="max-sm:sr-only">{t('Enrere')}</span></Button>}
        {step < 2 && <Button variant="primary" disabled={!ready} onClick={() => move(step + 1)}>{t('Continua')}<ArrowRight /></Button>}
      </div>
    </>
  )
}

/** Arbre mòdul → document → apartat. Amb «Tot el banc», desmarcar equival a excloure. */
function PartPicker({ plan, update }: { plan: Plan; update: (p: Partial<Plan>) => void }) {
  const { t } = useTranslation()
  const study = useStudy()
  const [weights, setWeights] = useState(plan.parts.some((p) => p.w !== 1))
  const [read, setRead] = useState('')
  const [shown, setShown] = useState<Set<string>>(new Set())
  const toggle = (code: string) => setShown((x) => { const n = new Set(x); if (!n.delete(code)) n.add(code); return n })
  const chosen = new Map(plan.parts.map((p) => [p.id, p.w]))
  const excluded = new Set(plan.excluded)
  const counts = useMemo(() => {
    const m = new Map<string, number>()
    for (const q of study.bank) if (study.isActive(q)) { m.set(q.part, (m.get(q.part) || 0) + 1); m.set(q.code, (m.get(q.code) || 0) + 1) }
    return m
  }, [study])
  const usable = (docs: Doc[]) => docs.flatMap((d) => d.parts.filter((p) => p.body && !study.blocked.has(p.id)).map((p) => p.id))
  const isOn = (id: string) => (plan.general ? !excluded.has(id) : chosen.has(id))
  const set = (ids: string[], on: boolean) => {
    if (plan.general) return update({ excluded: on ? plan.excluded.filter((x) => !ids.includes(x)) : [...new Set([...plan.excluded, ...ids])] })
    update({
      parts: on ? [...plan.parts, ...ids.filter((x) => !chosen.has(x)).map((id) => ({ id, w: 1 }))] : plan.parts.filter((p) => !ids.includes(p.id)),
      excluded: on ? plan.excluded.filter((x) => !ids.includes(x)) : plan.excluded,
    })
  }
  const modules = study.modules.map((m) => ({ m, docs: study.docs.filter((d) => d.code === m.code) })).filter((x) => x.docs.length)
  return (
    <>
      {plan.general && <p className="text-soft">{t('Entren totes les preguntes actives. Desmarca el que no vulguis.')}</p>}
      <ul className="space-y-2">
        {modules.map(({ m, docs }) => {
          const ids = usable(docs)
          const on = ids.filter(isOn).length
          return (
            <li key={m.code} className={cn('rounded-2xl border bg-surface transition-colors', on && !plan.general ? 'border-brand' : 'border-line')}>
              <div className="flex min-h-14 items-center pr-1.5">
                <TriState state={on === 0 ? 'off' : on === ids.length ? 'on' : 'some'} label={t('Tot el mòdul {{name}}', { name: study.moduleName(m.code) })} onChange={() => set(ids, on !== ids.length)} />
                <button type="button" aria-expanded={shown.has(m.code)} onClick={() => toggle(m.code)} className="flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-xl pl-1 text-left">
                  <span className="min-w-0 flex-1 py-3 font-semibold">{study.moduleName(m.code)}</span>
                  <span className="shrink-0 text-sm text-soft tabular-nums">{on > 0 && on < ids.length && `${on}/${ids.length} · `}{counts.get(m.code) || 0} <span className="max-sm:sr-only">{t('preguntes')}</span></span>
                  <ChevronDown className={cn('mr-2 size-5 shrink-0 text-soft transition-transform', shown.has(m.code) && 'rotate-180')} aria-hidden /><span className="sr-only">{t('Apartats')}</span>
                </button>
              </div>
              {shown.has(m.code) && (
                <div className="border-t border-line px-4 pb-3">
                  {docs.map((d) => (
                    <div key={d.id} className="pt-3">
                      {(docs.length > 1 || d.old) && <p className="text-sm font-semibold text-soft">{d.title} · {d.version}{d.old && ` · ${t('Històric')}`}</p>}
                      {d.parts.map((p) => {
                        const blocked = study.blocked.has(p.id)
                        return (
                          <div key={p.id} className="flex flex-wrap items-center gap-x-3">
                            <Check className="flex-1" disabled={blocked || !p.body} checked={isOn(p.id) && !blocked} onChange={(e) => set([p.id], e.target.checked)}
                              label={<span className="font-normal">{p.title} <span className="text-sm text-soft">· {blocked ? t('bloquejat') : counts.get(p.id) || 0}</span></span>} />
                            {weights && chosen.has(p.id) && !plan.general && (
                              <label className="flex items-center gap-2 text-sm">{t('Pes')}
                                <Input type="number" min={1} max={100} className="h-9 w-18" value={chosen.get(p.id)} onChange={(e) => update({ parts: plan.parts.map((x) => (x.id === p.id ? { ...x, w: Math.min(100, Math.max(1, +e.target.value || 1)) } : x)) })} />
                              </label>
                            )}
                            {plan.expand && !chosen.has(p.id) && d.id === `it${d.code}` && (
                              <Button size="sm" variant="ghost" aria-pressed={excluded.has(p.id)} onClick={() => update({ excluded: excluded.has(p.id) ? plan.excluded.filter((x) => x !== p.id) : [...plan.excluded, p.id] })}>
                                {excluded.has(p.id) ? t('Exclòs') : t('Exclou')}
                              </Button>
                            )}
                            <Button size="sm" variant="ghost" aria-label={t('Llegeix «{{title}}»', { title: p.title })} onClick={() => setRead(p.id)}><BookOpenText /></Button>
                          </div>
                        )
                      })}
                    </div>
                  ))}
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {!plan.general && (
        <Disclosure title={t('Opcions de la selecció')}>
          <Check label={t('Amplia amb les guies')} hint={t('Afegeix preguntes de les guies dels mateixos mòduls, encara que no les hagis marcat.')} checked={plan.expand} onChange={(e) => update({ expand: e.target.checked })} />
          <Check label={t('Dona més pes a alguns apartats')} hint={t('Un pes 2 té el doble de prioritat que un pes 1.')} checked={weights} onChange={(e) => { setWeights(e.target.checked); if (!e.target.checked) update({ parts: plan.parts.map((p) => ({ ...p, w: 1 })) }) }} />
        </Disclosure>
      )}
      {read && <SourceDialog part={read} onClose={() => setRead('')} />}
    </>
  )
}

function TriState({ state, label, onChange }: { state: 'on' | 'off' | 'some'; label: string; onChange: () => void }) {
  return (
    <span className="relative grid size-14 shrink-0 place-items-center">
      <input type="checkbox" className="size-5 accent-(--brand)" aria-label={label} checked={state === 'on'} ref={(el) => { if (el) el.indeterminate = state === 'some' }} onChange={onChange} />
    </span>
  )
}

const LEVEL_OPTIONS: [PlanLevel, string][] = [['Totes', 'Tots'], ['Fàcil', 'Fàcil'], ['Mitjana', 'Mitjà'], ['Difícil', 'Difícil']]
function Settings({ plan, update }: { plan: Plan; update: (p: Partial<Plan>) => void }) {
  const { t } = useTranslation()
  const study = useStudy()
  const topics = useMemo(() => {
    const pool = eligible(study, { ...plan, topic: '', level: 'Totes' })
    return [...new Set([...pool.map((q) => q.topic), ...(plan.topic ? [plan.topic] : [])])].sort((a, b) => a.localeCompare(b, 'ca'))
  }, [study, plan])
  const number = (key: 'count' | 'minutes' | 'penalty' | 'floor', label: string, extra: object, hint?: string) => (
    <Field label={label} hint={hint}>{(id) => <Input id={id} type="number" inputMode="decimal" value={plan[key]} onChange={(e) => update({ [key]: Number(e.target.value) })} {...extra} />}</Field>
  )
  return (
    <div className="space-y-5">
      <Card>
        <h2 className="mb-3 text-lg font-bold">{t('Quantes preguntes?')}</h2>
        <div className="flex flex-wrap items-center gap-2">
          {[5, 10, 20, 30, 50].map((n) => <Button key={n} variant={plan.count === n ? 'primary' : 'secondary'} aria-pressed={plan.count === n} className="min-w-14" onClick={() => update({ count: n })}>{n}</Button>)}
          <Input type="number" inputMode="numeric" min={1} max={200} aria-label={t('Una altra quantitat')} className="w-24" value={plan.count || ''} onChange={(e) => update({ count: Math.trunc(Number(e.target.value)) })} />
        </div>
        <h2 className="mt-6 mb-3 text-lg font-bold">{t('Quin nivell?')}</h2>
        <Segmented label={t('Nivell')} value={plan.level} onChange={(level) => update({ level })} options={LEVEL_OPTIONS.map(([v, l]) => [v, t(l)])} />
        <p className="mt-2 text-sm text-soft">{plan.level === 'Totes' ? t('Es combinaran els nivells disponibles.') : t(RUBRICS[plan.level])}</p>
        <h2 className="mt-6 mb-3 text-lg font-bold">{t('Amb temps?')}</h2>
        <div className="flex flex-wrap items-center gap-2">
          {[0, 10, 20, 30, 60].map((n) => <Button key={n} variant={plan.minutes === n ? 'primary' : 'secondary'} aria-pressed={plan.minutes === n} onClick={() => update({ minutes: n })}>{n ? `${n} min` : t('Sense límit')}</Button>)}
        </div>
      </Card>
      <Disclosure title={t('Tema i puntuació')} open={!!plan.topic || !!plan.penalty}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('Tema concret')} className="sm:col-span-2">{(id) => <Select id={id} value={plan.topic || ''} onChange={(e) => update({ topic: e.target.value })} options={[['', t('Tots els temes')], ...topics]} />}</Field>
          {number('minutes', t('Minuts'), { min: 0, max: 600 }, t('0 és sense límit.'))}
          {number('penalty', t('Resta per error'), { min: 0, step: 0.01 }, t('Per exemple, 0,33.'))}
          {number('floor', t('Nota mínima'), { max: 10, step: 0.1 })}
        </div>
        <p className="mt-3 text-sm text-soft">{t('Nota = 10 × (encerts − errors × penalització) / preguntes vàlides. En blanc no resta.')}</p>
      </Disclosure>
      {!plan.general && <Disclosure title={t('Conceptes destacats')} open={!!plan.focus}><Field label={t('Què ha remarcat el professorat?')} hint={t('Només s’utilitza quan prepares preguntes noves.')}>{(id) => <Textarea id={id} value={plan.focus} onChange={(e) => update({ focus: e.target.value })} />}</Field></Disclosure>}
    </div>
  )
}

function Coverage({ plan, pool }: { plan: Plan; pool: ReturnType<typeof eligible> }) {
  const { t } = useTranslation()
  const study = useStudy()
  const total = plan.parts.reduce((n, p) => n + p.w, 0)
  const missing = plan.general ? [] : plan.parts.map((p) => ({ title: study.part(p.id)?.title, n: pool.filter((q) => q.part === p.id).length, goal: Math.round((plan.count * p.w) / total) })).filter((x) => !x.n || x.n < x.goal)
  const byLevel = LEVELS.map((l) => [l, pool.filter((q) => q.level === l).length] as const).filter(([, n]) => n)
  return (
    <Card className="space-y-3">
      <h2 className="text-xl font-bold">{t(plan.name || planName(study, plan))}</h2>
      <p className="flex flex-wrap gap-1.5">
        <Badge>{t('{{count}} preguntes', { count: Math.min(plan.count, pool.length) })}</Badge>
        <Badge tone="sunken">{plan.general ? t('Tot el banc') : t('{{count}} apartats', { count: plan.parts.length })}</Badge>
        {plan.topic && <Badge tone="sunken">{plan.topic}</Badge>}
        <Badge tone="sunken">{plan.minutes ? `${plan.minutes} min` : t('Sense límit de temps')}</Badge>
        {plan.penalty > 0 && <Badge tone="sunken">−{plan.penalty} {t('per error')}</Badge>}
        {byLevel.map(([l, n]) => <Badge key={l} tone="peach">{t(l === 'Mitjana' ? 'Mitjà' : l)} · {n}</Badge>)}
      </p>
      {pool.length < plan.count && <Callout tone="warn">{pool.length ? t('Només hi ha {{count}} preguntes. No se’n repetirà cap.', { count: pool.length }) : t('No hi ha cap pregunta amb aquests filtres. Prova amb tots els nivells o prepara’n de noves.')}</Callout>}
      {missing.length > 0 && pool.length > 0 && <Disclosure title={t('Apartats amb poques preguntes')}><DataTable caption={t('Apartats amb poques preguntes')} head={[t('Apartat'), t('Al banc'), t('Orientatiu')]} rows={missing.map((x) => [x.title, x.n, x.goal])} /></Disclosure>}
    </Card>
  )
}
