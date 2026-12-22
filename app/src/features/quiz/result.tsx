import { Link, useParams } from '@tanstack/react-router'
import { ArrowLeft, EllipsisVertical, FileCheck2, Printer, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { attempt, dateTime, pct } from '@/app/lib'
import { useOne, useStudy } from '@/app/study'
import { Badge, Button, Callout, Card, Check, DataTable, Disclosure, Empty, Field, PageHeader, Segmented, Select, Textarea } from '@/components/ui/core'
import { confirm, Dialog } from '@/components/ui/dialog'
import { Menu } from '@/components/ui/menu'
import { db, put, remove, rows } from '@/data/db'
import { breakdown, percent, rebuildRepeat, reviseSession, type Revision, sameVersion, wrongItems } from '@/domain/quiz'
import { check, shuffle, uid } from '@/domain/text'
import type { Question, Result, Session } from '@/domain/types'
import { caliArt } from '../cali/cali'
import { useStart } from './actions'
import { ContrastView, Explain, levelLabel, sourceName, Stem } from './explain'

export default function ResultPage() {
  const { t } = useTranslation()
  const { id } = useParams({ strict: false }) as { id: string }
  const study = useStudy()
  const start = useStart()
  const s = useOne('sessions', id)
  const [print, setPrint] = useState<'test' | 'key' | null>(null)
  if (s === undefined) return null
  if (!s?.result) return <Empty title={t('No hem trobat aquest resultat')} action={<Button asChild><Link to="/estudi/resultats">{t('Tots els resultats')}</Link></Button>} />
  if (print) return <PrintSheet s={s} type={print} onClose={() => setPrint(null)} />
  const wrong = wrongItems(s)

  const retry = () => attempt(async () => {
    const usable = wrong.filter((q) => { const live = study.question(q.id); return live && study.isActive(live) && !live.issues })
    check(usable.length, 'Preguntes suspeses o bloquejades. Revisa-les al banc.')
    if (usable.length < wrong.length && !(await confirm({ title: t('Hi ha preguntes suspeses'), body: t('Vols practicar les {{count}} disponibles?', { count: usable.length }), action: t('Practica') }))) return
    const qs = shuffle(structuredClone(usable))
    for (const q of qs) q.opts = shuffle(q.opts)
    await start({ ...structuredClone(s.plan), id: uid(), retry: true, adaptive: false, name: `Errors · ${s.plan.name}`, count: qs.length, minutes: 0 }, 'practice', qs)
  })
  return (
    <>
      <PageHeader title={t(s.plan.name)} back={<Button asChild variant="ghost" size="sm"><Link to="/estudi/resultats"><ArrowLeft />{t('Resultats')}</Link></Button>}
        actions={<>
          {wrong.length > 0 && <Button variant="primary" onClick={retry}><RotateCcw />{t('Repeteix els errors ({{count}})', { count: wrong.length })}</Button>}
          <Menu trigger={<Button size="icon" aria-label={t('Més opcions')}><EllipsisVertical /></Button>} items={[
            { label: t('Imprimeix el test'), icon: Printer, onSelect: () => setPrint('test') }, { label: t('Imprimeix el solucionari'), icon: FileCheck2, onSelect: () => setPrint('key') },
          ]} />
        </>}>
        {s.mode === 'exam' ? t('Examen') : t('Pràctica')} · {dateTime(s.end)}
      </PageHeader>
      <Correction s={s} editable />
      {s.original && (
        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-bold">{t('Registre de revisions')}</h2>
          {s.changes?.map((c) => <Callout key={c.time}>{dateTime(c.time)} · {t('Pregunta {{n}}', { n: c.index + 1 })} · {t(c.decision)} · {c.reason} · {c.before.grade} → {c.after.grade}</Callout>)}
          <Disclosure title={`${t('Intent original')} · ${s.original.result?.grade}/10`}><Correction s={s.original} /></Disclosure>
        </section>
      )}
    </>
  )
}

const statusOf = (s: Pick<Session, 'void' | 'answers'>, q: Question) => (s.void.includes(q.id) ? 'Anul·lada' : !s.answers[q.id] ? 'En blanc' : s.answers[q.id] === q.key ? 'Encert' : 'Error')
const TONES = { 'Anul·lada': 'warn', 'En blanc': 'sunken', Encert: 'good', Error: 'bad' } as const

function Correction({ s, editable }: { s: Omit<Session, 'original'>; editable?: boolean }) {
  const { t } = useTranslation()
  const study = useStudy()
  const [filter, setFilter] = useState<'all' | 'wrong'>('all')
  const [review, setReview] = useState<number | null>(null)
  const r = s.result as Result
  const table = (key: (q: Question) => string, title: string) => (
    <DataTable caption={title} head={[title, t('Encerts'), t('Errors'), t('En blanc'), '%']} rows={breakdown(s as Session, key).map((x) => [x.label, x.ok, x.fail, x.blank, pct(percent(x))])} />
  )
  return (
    <>
      <div className="grid gap-4 rounded-card bg-hero p-5 text-white sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-8 sm:p-7">
        <p className="font-display text-6xl font-extrabold tracking-tight text-lime">{r.grade}<span className="text-2xl font-semibold text-white/70"> / 10</span></p>
        <div>
          <dl className="grid grid-cols-3 gap-4 text-center sm:max-w-sm sm:text-left">
            {([[r.ok, t('encerts')], [r.fail, t('errors')], [r.blank, t('en blanc')]] as const).map(([n, l]) => <div key={l} className="flex flex-col-reverse"><dt className="text-sm text-white/75">{l}</dt><dd className="text-2xl font-bold tabular-nums">{n}</dd></div>)}
          </dl>
          <p className="mt-3 text-sm text-white/75">
            {r.n ? `10 × (${r.ok} − ${r.fail} × ${s.plan.penalty}) / ${r.n} · ${t('mínim')} ${s.plan.floor}` : t('Sense preguntes vàlides. No hi ha nota.')}{s.qs.length - r.n > 0 && ` · ${t('{{count}} anul·lades, fora del càlcul', { count: s.qs.length - r.n })}`}
          </p>
        </div>
        {editable && !study.profile.settings.caliHide && <img src={caliArt} alt="" className="hidden h-24 sm:block" />}
      </div>
      <div className="mt-6 mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{t('Respostes i fonts')}</h2>
        <Segmented label={t('Mostra')} value={filter} onChange={setFilter} options={[['all', t('Totes')], ['wrong', t('Per repassar')]]} />
      </div>
      <div className="space-y-2">
        {s.qs.map((q, i) => {
          const status = statusOf(s, q)
          if (filter === 'wrong' && status === 'Encert') return null
          return (
            <Disclosure key={q.id} title={<span className="flex items-start gap-3"><Badge tone={TONES[status]} className="mt-0.5 shrink-0">{t(status)}</Badge><span className="min-w-0 font-medium">{i + 1}. <Stem text={q.ask} /></span></span>}>
              <Explain q={q} answer={s.answers[q.id]} />
              {editable && <Button size="sm" className="mt-3" onClick={() => setReview(i)}>{t('Revisa aquesta pregunta')}</Button>}
            </Disclosure>
          )
        })}
      </div>
      <Disclosure className="mt-6" title={t('Detall per tema i dificultat')}>
        <div className="space-y-4">{table((q) => `${q.code.length > 5 ? '' : `${q.code} · `}${q.topic}`, t('Tema'))}{table((q) => t(levelLabel(q.level)), t('Dificultat'))}</div>
      </Disclosure>
      {review !== null && <ReviewDialog s={s as Session} index={review} onClose={() => setReview(null)} />}
    </>
  )
}

function ReviewDialog({ s, index, onClose }: { s: Session; index: number; onClose: () => void }) {
  const { t } = useTranslation()
  const study = useStudy()
  const q = s.qs[index]
  const [reason, setReason] = useState('')
  const [key, setKey] = useState(q.key)
  const [why, setWhy] = useState(q.opts.map((o) => o.why))
  const [confirmed, setConfirmed] = useState(false)
  const apply = (decision: Revision['decision']) => attempt(async () => {
    const { pid } = study
    const next = reviseSession(s, { index, decision, reason: reason.trim(), key, why: why.map((w) => w.trim()), confirmed }, study.docs, study.blocked.has(q.part))
    const live = study.question(q.id)
    await db.transaction('rw', [db.sessions, db.questions, db.repeats], async () => {
      await put('sessions', pid, next)
      if (decision === 'Comentari') return
      // La mateixa versió queda suspesa al banc fins que es revisi.
      if (live && sameVersion(live, q)) await put('questions', pid, { ...live, state: 'hold', issues: reason.trim() })
      const repeat = rebuildRepeat((await rows('sessions', pid)).filter((x) => x.end), q.id)
      if (repeat) await put('repeats', pid, { id: q.id, ...repeat })
      else await remove('repeats', pid, q.id)
    })
    toast.success(`${t('Revisió desada')} · ${s.result?.grade} → ${next.result?.grade}`)
    onClose()
  })
  return (
    <Dialog open onClose={onClose} title={t('Revisa aquesta pregunta')} description={sourceName(study, q)}
      footer={<>
        <Button onClick={() => apply('Comentari')}>{t('Desa el comentari')}</Button>
        {!s.void.includes(q.id) && <Button variant="danger" onClick={() => apply('Anul·lada')}>{t('Anul·la la pregunta')}</Button>}
      </>}>
      <ContrastView q={q} />
      <Field label={t('Motiu')} hint={t('Si anul·les o canvies la clau, la pregunta queda suspesa al banc i es recalcula aquest intent.')}>{(id) => <Textarea id={id} value={reason} onChange={(e) => setReason(e.target.value)} />}</Field>
      <Disclosure title={t('Corregeix la clau i les explicacions')}>
        <div className="space-y-3">
          <Field label={t('Resposta correcta')}>{(id) => <Select id={id} value={key} onChange={(e) => setKey(e.target.value)} options={q.opts.map((o): [string, string] => [o.id, o.label])} />}</Field>
          {q.opts.map((o, j) => <Field key={o.id} label={o.label}>{(id) => <Textarea id={id} className="min-h-20" value={why[j]} onChange={(e) => setWhy(why.map((w, k) => (k === j ? e.target.value : w)))} />}</Field>)}
          <Check label={t('He comprovat amb la font la resposta única i les quatre justificacions.')} hint={t('Si estava anul·lada, tornarà a puntuar.')} checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
          <Button variant="primary" onClick={() => apply('Correcció')}>{t('Aplica i recalcula')}</Button>
        </div>
      </Disclosure>
    </Dialog>
  )
}

function PrintSheet({ s, type, onClose }: { s: Session; type: 'test' | 'key'; onClose: () => void }) {
  const { t } = useTranslation()
  const study = useStudy()
  useEffect(() => { const timer = setTimeout(() => window.print(), 150); return () => clearTimeout(timer) }, [])
  return (
    <Card className="print:border-0 print:p-0">
      <div className="no-print mb-5 flex gap-2"><Button onClick={onClose}><ArrowLeft />{t('Torna a la correcció')}</Button><Button variant="primary" onClick={() => window.print()}><Printer />{t('Imprimeix')}</Button></div>
      <h1 className="mb-5 text-2xl font-bold">{type === 'test' ? t('Test') : t('Solucionari')} · {t(s.plan.name)}</h1>
      {s.qs.map((q, i) => (
        <article key={q.id} className="mb-5">
          <p className="font-semibold">{i + 1}. <Stem text={q.ask} />{s.void.includes(q.id) && ` (${t('Anul·lada')})`}</p>
          <ol className="ml-6 list-[upper-alpha]">{q.opts.map((o) => <li key={o.id} className={type === 'key' && o.id === q.key ? 'font-semibold' : ''}>{type === 'key' && o.id === q.key && '✓ '}{o.label}{type === 'key' && <span className="font-normal"> · {o.why}</span>}</li>)}</ol>
          {type === 'key' && <p className="text-sm text-soft">{sourceName(study, q)}</p>}
        </article>
      ))}
    </Card>
  )
}
