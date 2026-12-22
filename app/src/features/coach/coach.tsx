import { Brain, CalendarPlus, EllipsisVertical, GalleryVerticalEnd, PenLine, Sparkles, TimerReset, Trash2, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { attempt, date, dateTime } from '@/app/lib'
import { useGo } from '@/app/param'
import { type StudyContext, useHistory, useRows, useStudy } from '@/app/study'
import { Badge, Button, Callout, Card, Disclosure, Field, Input, Meter, PageHeader, Select } from '@/components/ui/core'
import { Dialog } from '@/components/ui/dialog'
import { Menu } from '@/components/ui/menu'
import { type CardProgress, put, remove } from '@/data/db'
import { defaultPlan, eligible, partStats } from '@/domain/quiz'
import { check, isoDate, shuffle, uid } from '@/domain/text'
import { LEVELS, type Plan, type PlanLevel } from '@/domain/types'
import { setProposal } from '../classroom/proposal'
import { remoteReady } from '../classroom/remote'
import { reviewPlan, useStart } from '../quiz/actions'
import { levelLabel } from '../quiz/explain'
import { setPlan } from '../quiz/plan-store'
import { dueCount } from '../quiz/results'
import { setDeck } from './deck'

/** Prepara una tanda de targetes o de preguntes obertes. */
export function buildDeck(study: StudyContext, plan: Plan, kind: 'flash' | 'due' | 'essay', cards: CardProgress[]) {
  const progress = new Map(cards.map((c) => [c.id, c.due]))
  const list = shuffle(eligible(study, plan))
    .filter((q) => kind !== 'due' || (progress.get(q.id) ?? Number.POSITIVE_INFINITY) <= Date.now())
    .sort((a, b) => (progress.get(a.id) || 0) - (progress.get(b.id) || 0)).slice(0, plan.count)
  check(list.length, 'No hi ha preguntes disponibles en aquesta selecció.')
  setDeck({ cards: list, mode: kind === 'essay' ? 'essay' : 'flash' })
}

export default function Coach() {
  const { t } = useTranslation()
  const study = useStudy()
  const start = useStart()
  const go = useGo()
  const history = useHistory()?.history
  const cards = useRows('cards')
  const essays = useRows('essays')
  const [code, setCode] = useState('')
  const [part, setPart] = useState('')
  const [count, setCount] = useState(10)
  const [minutes, setMinutes] = useState(15)
  const [level, setLevel] = useState<PlanLevel>('Totes')
  const stats = useMemo(() => partStats(history || []), [history])
  const parts = useMemo(() => [...new Set(study.bank.filter((q) => study.isActive(q) && (!code || q.code === code)).map((q) => q.part))]
    .map((id): [string, string] => [id, `${code ? '' : `${study.docOfPart(id)?.code} · `}${study.part(id)?.title}`]), [study, code])
  if (!cards || !essays || !history) return null
  const due = dueCount(study.repeat)
  const pending = cards.filter((c) => c.due <= Date.now()).length
  const plan: Plan = { ...defaultPlan(), count, level: 'Totes', general: !part, parts: part ? [{ id: part, w: 1 }] : [], codes: code ? [code] : [] }
  const available = eligible(study, plan).length
  const lesson = (kind: 'flash' | 'due' | 'essay', p = plan) => attempt(() => { buildDeck(study, p, kind, cards); go('/estudi/repas/targetes') })
  const mock = () => attempt(async () => {
    check(Number.isInteger(minutes) && minutes >= 1 && minutes <= 180, 'Indica entre 1 i 180 minuts.')
    check(eligible(study, { ...plan, level }).length >= count, 'No hi ha prou preguntes. Redueix la quantitat o amplia la selecció.')
    await start({ ...plan, level, minutes, name: 'Simulacre cronometrat' }, 'exam')
  })
  const modes = [
    { icon: Brain, title: t('Test adaptatiu'), text: t('S’ajusta a cada resposta i prioritza el que et costa.'), run: () => start({ ...plan, name: 'Pràctica adaptativa', adaptive: true }, 'practice') },
    { icon: GalleryVerticalEnd, title: t('Targetes'), text: t('Recorda la resposta abans de girar la targeta.'), run: () => lesson('flash') },
    { icon: PenLine, title: t('Resposta oberta'), text: t('Escriu-la i contrasta-la amb la font.'), run: () => lesson('essay') },
  ]
  return (
    <>
      <PageHeader title={t('Repàs i agenda')} />
      <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <Card className="flex flex-wrap items-center gap-4 border-0 bg-hero text-white">
            <Sparkles className="size-8 text-lime" aria-hidden />
            <div className="min-w-48 flex-1">
              <h2 className="text-xl font-bold">{due + pending ? t('Per repassar avui') : t('Avui estàs al dia')}</h2>
              <p className="text-white/80">{due + pending ? `${t('{{count}} preguntes', { count: due })} · ${t('{{count}} targetes', { count: pending })}` : stats[0] && stats[0].ok < stats[0].n ? t('Un bon tema per continuar: {{topic}}.', { topic: stats[0].topic }) : t('Comença amb targetes o amb un test adaptatiu.')}</p>
            </div>
            {due > 0 && <Button variant="lime" onClick={() => start(reviewPlan('due'), 'practice')}>{t('Repassa preguntes')}</Button>}
            {pending > 0 && <Button variant="hero" onClick={() => lesson('due', { ...defaultPlan(), general: true, level: 'Totes', count: 60 })}>{t('Repassa targetes')}</Button>}
          </Card>
          <Card>
            <h2 className="mb-4 text-xl font-bold">{t('Prepara una sessió')}</h2>
            <div className="grid gap-4 sm:grid-cols-[1fr_1fr_6rem]">
              <Field label={t('Mòdul')}>{(id) => <Select id={id} value={code} onChange={(e) => { setCode(e.target.value); setPart('') }} options={[['', t('Tots els mòduls')], ...study.moduleOptions]} />}</Field>
              <Field label={t('Apartat')}>{(id) => <Select id={id} value={part} onChange={(e) => setPart(e.target.value)} options={[['', t('Tots')], ...parts]} />}</Field>
              <Field label={t('Quantitat')}>{(id) => <Input id={id} type="number" min={1} max={60} value={count || ''} onChange={(e) => setCount(Math.min(60, Math.trunc(+e.target.value)))} />}</Field>
            </div>
            <p className="mt-2 text-sm text-soft" role="status">{t('{{count}} preguntes disponibles, de tots els nivells', { count: available })}</p>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
              {modes.map(({ icon: Icon, title, text, run }) => (
                <button key={title} type="button" disabled={!available || count < 1} onClick={() => void run()} className="flex items-start gap-3 rounded-2xl bg-sunken p-4 text-left transition-colors enabled:hover:bg-tint enabled:hover:text-on-tint disabled:opacity-50 sm:flex-col">
                  <Icon className="size-6 shrink-0 text-brand" aria-hidden /><span><strong className="block">{title}</strong><span className="text-sm opacity-80">{text}</span></span>
                </button>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-line pt-4">
              <Field label={t('Nivell')} className="min-w-36 flex-1">{(id) => <Select id={id} value={level} onChange={(e) => setLevel(e.target.value as PlanLevel)} options={(['Totes', ...LEVELS] as const).map((l): [string, string] => [l, t(levelLabel(l))])} />}</Field>
              <Field label={t('Minuts')} className="w-24">{(id) => <Input id={id} type="number" min={1} max={180} value={minutes || ''} onChange={(e) => setMinutes(Math.trunc(+e.target.value))} />}</Field>
              <Button onClick={mock}><TimerReset />{t('Simulacre d’examen')}</Button>
            </div>
            <Disclosure className="mt-4" title={t('Com es trien les preguntes?')}>
              <p className="text-[0.95rem]">{t('El test adaptatiu prioritza els errors, els repassos pendents i els temes amb menys encerts. Després reordena les preguntes que encara no has vist segons cada resposta. Les targetes i les respostes obertes són d’autoavaluació i no canvien la nota dels tests.')}</p>
            </Disclosure>
          </Card>
          {stats.length > 0 && (
            <Card>
              <h2 className="mb-4 text-xl font-bold">{t('On tens més marge')}</h2>
              <ul className="space-y-4">
                {stats.slice(0, 6).map((s) => (
                  <li key={s.id} className="flex items-center gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex justify-between gap-3 text-sm"><span className="font-medium">{s.topic}</span><span className="shrink-0 text-soft tabular-nums">{t('{{ok}} de {{n}}', { ok: s.ok, n: s.n })}</span></div>
                      <Meter value={s.ok} max={s.n} label={s.topic} />
                    </div>
                    {study.part(s.id) && <Button size="sm" variant="tint" onClick={() => { setPlan({ ...defaultPlan(), level: 'Totes', codes: [s.code], parts: [{ id: s.id, w: 1 }] }); go('/estudi/test') }}>{t('Practica')}</Button>}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
        <div className="space-y-5">
          <Agenda />
          {essays.length > 0 && (
            <section>
              <h2 className="mb-3 text-xl font-bold">{t('Respostes obertes')}</h2>
              <div className="space-y-2">
                {essays.sort((a, b) => b.at - a.at).map((e) => (
                  <Disclosure key={e.id} title={e.ask}>
                    <p className="whitespace-pre-wrap">{e.answer}</p>
                    <Callout className="mt-3">{e.quote}</Callout>
                    <div className="mt-3 flex items-center gap-2 text-sm text-soft"><Badge>{t(e.rating)}</Badge>{dateTime(e.at)}
                      <Button size="sm" variant="ghost" className="ml-auto" aria-label={t('Esborra')} onClick={() => attempt(async () => { await remove('essays', study.pid, e.id); toast(t('Resposta esborrada.'), { action: { label: t('Desfés'), onClick: () => void put('essays', study.pid, e) } }) })}><Trash2 /></Button>
                    </div>
                  </Disclosure>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  )
}

export interface AgendaEntry { id: string; title: string; date: string; code: string; plan?: Plan; shared?: string }
export function useAgenda(): AgendaEntry[] | undefined {
  const agenda = useRows('agenda')
  const plans = useRows('plans')
  return useMemo(() => agenda && plans && [...agenda, ...plans.filter((p) => p.date).map((p) => ({ id: p.id, title: p.name, date: p.date, code: '', plan: p }))].sort((a, b) => a.date.localeCompare(b.date)), [agenda, plans])
}

function Agenda() {
  const { t } = useTranslation()
  const study = useStudy()
  const go = useGo()
  const list = useAgenda()
  const [adding, setAdding] = useState(false)
  if (!list) return null
  const today = isoDate()
  const row = (a: AgendaEntry) => (
    <li key={a.id} className="flex items-center gap-3 py-2.5">
      <DateTile iso={a.date} />
      <span className="min-w-0 flex-1"><strong className="block">{a.title}</strong><span className="text-sm text-soft">{a.plan ? t('Test preparat') : a.code ? study.moduleName(a.code) : t('Data personal')}{a.shared && ` · ${t('Classe')}`}</span></span>
      {a.plan ? <Button size="sm" variant="tint" onClick={() => { setPlan(a.plan as Plan); go('/estudi/test') }}>{t('Obre')}</Button> : (
        <Menu trigger={<Button size="icon" variant="ghost" aria-label={t('Opcions de «{{title}}»', { title: a.title })}><EllipsisVertical /></Button>} items={[
          remoteReady && !a.shared && { label: t('Proposa-la al grup'), icon: Users, onSelect: () => { setProposal({ kind: 'date', content: { title: a.title, date: a.date, code: a.code } }); go('/estudi/classe', { proposta: '1' }) } },
          { label: t('Treu de l’agenda'), icon: Trash2, danger: true, onSelect: () => void attempt(async () => {
            await remove('agenda', study.pid, a.id)
            toast(t('Data esborrada.'), { action: { label: t('Desfés'), onClick: () => void put('agenda', study.pid, { id: a.id, title: a.title, date: a.date, code: a.code, shared: a.shared }) } })
          }) },
        ]} />
      )}
    </li>
  )
  const next = list.filter((a) => a.date >= today)
  const past = list.filter((a) => a.date < today)
  return (
    <Card>
      <div className="mb-2 flex items-center justify-between gap-2"><h2 className="text-xl font-bold">{t('Agenda')}</h2><Button size="sm" onClick={() => setAdding(true)}><CalendarPlus />{t('Afegeix')}</Button></div>
      {next.length ? <ul className="divide-y divide-line">{next.map(row)}</ul> : <p className="text-soft">{t('Afegeix-hi exàmens i lliuraments. També hi surten els tests que desis amb data.')}</p>}
      {past.length > 0 && <Disclosure className="mt-3" title={t('Dates passades')}><ul className="divide-y divide-line">{past.reverse().map(row)}</ul></Disclosure>}
      {adding && <EventDialog onClose={() => setAdding(false)} />}
    </Card>
  )
}
export function DateTile({ iso }: { iso: string }) {
  const [day, month] = date(`${iso}T12:00`).split(/\s(?:de\s|d’)?/)
  return <span className="grid w-13 shrink-0 place-items-center rounded-xl bg-peach py-1.5 text-on-peach"><strong className="font-display text-xl leading-none">{day}</strong><span className="text-xs font-semibold">{month}</span></span>
}
function EventDialog({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation()
  const study = useStudy()
  const [title, setTitle] = useState('')
  const [day, setDay] = useState(isoDate())
  const [code, setCode] = useState('')
  const save = () => attempt(async () => {
    check(title.trim() && day, 'Indica un títol i una data.')
    await put('agenda', study.pid, { id: uid(), title: title.trim(), date: day, code })
    onClose()
  })
  return (
    <Dialog open onClose={onClose} title={t('Examen o lliurament')} footer={<Button variant="primary" onClick={save}>{t('Desa')}</Button>}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void save() }}>
        <Field label={t('Títol')}>{(id) => <Input id={id} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} />}</Field>
        <Field label={t('Data')}>{(id) => <Input id={id} type="date" value={day} onChange={(e) => setDay(e.target.value)} />}</Field>
        <Field label={t('Mòdul')}>{(id) => <Select id={id} value={code} onChange={(e) => setCode(e.target.value)} options={[['', t('Cap')], ...study.moduleOptions]} />}</Field>
        <button type="submit" className="hidden" />
      </form>
    </Dialog>
  )
}
