import { Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, Eraser, Flag, Grid3x3, MessageCircleQuestion, Pause, Timer } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { attempt } from '@/app/lib'
import { useGo } from '@/app/param'
import { useHistory, useStudy } from '@/app/study'
import { Badge, Button, Callout, cn, Empty, Meter } from '@/components/ui/core'
import { askText, confirm, Dialog } from '@/components/ui/dialog'
import { db } from '@/data/db'
import { adapt, score } from '@/domain/quiz'
import type { Session } from '@/domain/types'
import { caliArt } from '../cali/cali'
import { finishSession, holdQuestion, mutateSession, toggleFlag } from './actions'
import { ContrastView, Explain, levelLabel, Stem } from './explain'

export default function Player() {
  const { t } = useTranslation()
  const history = useHistory()
  if (!history) return null
  if (!history.active)
    return <div className="pt-16"><Empty title={t('No hi ha cap sessió oberta')} action={<><Button asChild variant="primary"><Link to="/estudi/test">{t('Crea un test')}</Link></Button><Button asChild><Link to="/">{t('Inici')}</Link></Button></>} /></div>
  return <Quiz key={history.active.id} s={history.active} />
}

/** Compte enrere. Desa el temps restant cada 15 segons i en sortir. */
function useClock(s: Session, pid: string, onEnd: () => void) {
  const [left, setLeft] = useState(s.left)
  const end = useRef(onEnd)
  end.current = onEnd
  // biome-ignore lint/correctness/useExhaustiveDependencies: només es reinicia en canviar de sessió
  useEffect(() => {
    if (s.left === null) return
    const deadline = Date.now() + s.left * 1000
    const now = () => Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
    const store = () => { void db.sessions.update([pid, s.id], { left: now() }) }
    const timer = setInterval(() => {
      const n = now()
      setLeft(n)
      if (n === 0) { clearInterval(timer); end.current() } else if (n % 15 === 0) store()
    }, 1000)
    addEventListener('pagehide', store)
    return () => { clearInterval(timer); removeEventListener('pagehide', store); store() }
  }, [s.id, pid])
  return left
}

function Quiz({ s }: { s: Session }) {
  const { t } = useTranslation()
  const study = useStudy()
  const go = useGo()
  const { pid } = study
  const [panel, setPanel] = useState<'map' | 'check' | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const q = s.qs[s.at]
  const answer = s.answers[q.id] as string | undefined
  const practice = s.mode === 'practice'
  const voided = s.void.includes(q.id)
  const locked = voided || (practice && !!answer)
  const last = s.at === s.qs.length - 1
  const flagged = study.flags.includes(q.id)

  const finish = useCallback(() => attempt(async () => {
    await finishSession(pid, s.id)
    go(`/estudi/resultats/${s.id}`)
  }), [pid, s.id, go])
  const left = useClock(s, pid, finish)

  const goTo = (target: (at: number) => number) => {
    setPanel(null)
    void attempt(() => mutateSession(pid, s.id, (x) => {
      const at = target(x.at)
      if (!x.qs[at]) return
      x.at = at
      if (x.seen && !x.seen.includes(x.qs[at].id)) x.seen.push(x.qs[at].id)
    }))
  }
  const jump = (at: number) => goTo(() => at)
  // Relatiu a l’últim estat desat: no es perd cap pulsació seguida.
  const step = (n: number) => goTo((at) => at + n)
  const choose = (id: string) => {
    if (locked) return
    void attempt(() => mutateSession(pid, s.id, (x) => { x.answers[q.id] = id; adapt(x) }))
  }
  const askFinish = async () => {
    const blank = score(s).blank
    if (await confirm({ title: t('Vols acabar la sessió?'), body: blank ? t('Queden {{count}} preguntes en blanc.', { count: blank }) : t('Has respost totes les preguntes.'), action: t('Acaba i corregeix') })) await finish()
  }
  const doubt = () => attempt(async () => {
    const reason = await askText({ title: t('Quin dubte tens?'), body: t('La pregunta quedarà suspesa al banc i fora de la puntuació.'), input: { label: t('Motiu'), value: t('Possible ambigüitat') } })
    if (reason) { await holdQuestion(study, q.id, 'hold', reason); setPanel(null) }
  })

  const first = useRef(true)
  // biome-ignore lint/correctness/useExhaustiveDependencies: en canviar de pregunta
  useEffect(() => {
    if (first.current) { first.current = false; return }
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [q.id])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('[role=dialog],[role=alertdialog]')) return
      const i = 'abcd'.indexOf(e.key.toLowerCase()) >= 0 ? 'abcd'.indexOf(e.key.toLowerCase()) : '1234'.indexOf(e.key)
      if (i >= 0 && e.key.length === 1) choose(q.opts[i].id)
      else if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowLeft') step(-1)
      else return
      e.preventDefault()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  return (
    <>
      <header className="sticky top-0 z-20 -mx-4 bg-bg/95 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 backdrop-blur-md sm:-mx-6 sm:px-6">
        <div className="mb-3 flex items-center gap-2">
          <Button asChild variant="ghost" size="sm" className="-ml-2"><Link to="/"><Pause />{t('Pausa')}</Link></Button>
          <button type="button" onClick={() => setPanel('map')} className="mx-auto flex min-h-10 items-center gap-2 rounded-xl px-3 font-semibold tabular-nums hover:bg-sunken" aria-label={t('Pregunta {{n}} de {{total}}. Obre l’índex', { n: s.at + 1, total: s.qs.length })}>
            {s.at + 1} / {s.qs.length} <Grid3x3 className="size-4 text-soft" aria-hidden />
          </button>
          {left !== null
            ? <span role="timer" className={cn('flex min-w-20 items-center justify-end gap-1.5 font-semibold tabular-nums', left < 60 && 'text-danger')}><Timer className="size-4" aria-hidden />{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
            : <Badge tone={practice ? 'tint' : 'peach'}>{practice ? t('Pràctica') : t('Examen')}</Badge>}
        </div>
        <Meter value={s.at + 1} max={s.qs.length} label={t('Progrés')} />
      </header>

      <p className="mt-4 mb-3 flex flex-wrap gap-1.5"><Badge>{q.code.length > 5 ? study.moduleName(q.code) : q.code} · {q.topic}</Badge><Badge tone="sunken">{t(levelLabel(q.level))}</Badge>{q.extra && <Badge tone="peach">{t('Ampliació')}</Badge>}</p>
      <h1 ref={heading} tabIndex={-1} className="text-xl leading-snug font-semibold outline-none sm:text-2xl"><Stem text={q.ask} /></h1>

      {locked && answer && practice && !voided ? (
        <div className="mt-5 space-y-4" role="status">
          <div className={cn('flex items-center gap-3 rounded-2xl px-4 py-2', answer === q.key ? 'bg-good text-on-good' : 'bg-peach text-on-peach')}>
            {!study.profile.settings.caliHide && <img src={caliArt} alt="" className="h-11" />}
            <p><strong>{answer === q.key ? t('Encert!') : t('Encara no.')}</strong> {answer !== q.key && t('Aquest error ens dona una pista de què podem repassar.')}</p>
          </div>
          <Explain q={q} answer={answer} compact />
        </div>
      ) : (
        <div className="mt-5 grid gap-2.5" role="group" aria-label={t('Opcions')}>
          {q.opts.map((o, i) => (
            <button key={o.id} type="button" disabled={locked} aria-pressed={o.id === answer} onClick={() => choose(o.id)}
              className={cn('flex min-h-15 items-center gap-4 rounded-2xl border-2 bg-surface px-4 py-3 text-left text-[1.05rem] transition-colors', o.id === answer ? 'border-brand bg-tint text-on-tint' : 'border-line enabled:hover:border-field')}>
              <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg text-sm font-bold', o.id === answer ? 'bg-brand text-on-brand' : 'bg-sunken')}>{'ABCD'[i]}</span>
              {o.label}
            </button>
          ))}
          {voided && <Callout tone="warn">{t('Anul·lada. Queda fora de la puntuació.')}</Callout>}
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-1">
        <Button variant="ghost" size="sm" aria-pressed={flagged} onClick={() => attempt(() => toggleFlag(study, q.id))}><Flag className={cn(flagged && 'fill-current text-danger')} />{flagged ? t('Marcada') : t('Marca')}</Button>
        {!voided && <Button variant="ghost" size="sm" onClick={() => (practice && answer ? setPanel('check') : void doubt())}><MessageCircleQuestion />{t('Tinc un dubte')}</Button>}
        {!practice && answer && <Button variant="ghost" size="sm" onClick={() => attempt(() => mutateSession(pid, s.id, (x) => { delete x.answers[q.id] }))}><Eraser />{t('Deixa en blanc')}</Button>}
      </div>

      <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl gap-2 px-4 py-3 sm:px-6">
          <Button size="lg" className="max-sm:px-4" disabled={!s.at} onClick={() => step(-1)}><ArrowLeft /><span className="max-sm:sr-only">{t('Anterior')}</span></Button>
          {!last && <Button size="lg" variant="ghost" className="max-sm:px-3" onClick={askFinish}>{t('Acaba')}</Button>}
          {last ? <Button size="lg" variant="primary" className="ml-auto flex-1 sm:flex-none" onClick={askFinish}>{t('Acaba i corregeix')}</Button>
            : <Button size="lg" variant={answer || voided ? 'primary' : 'secondary'} className="ml-auto flex-1 sm:flex-none sm:px-10" onClick={() => step(1)}>{answer || voided ? t('Següent') : t('Salta')}<ArrowRight /></Button>}
        </div>
      </footer>

      {panel === 'map' && (
        <Dialog open onClose={() => setPanel(null)} title={t('Preguntes')} description={s.plan.name}>
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
            {s.qs.map((o, i) => (
              <button key={o.id} type="button" onClick={() => jump(i)} aria-current={i === s.at || undefined}
                aria-label={`${i + 1} · ${s.void.includes(o.id) ? t('Anul·lada') : s.answers[o.id] ? t('Resposta') : t('En blanc')}`}
                className={cn('relative grid h-12 place-items-center rounded-xl font-semibold', s.void.includes(o.id) ? 'bg-warn text-on-warn line-through' : s.answers[o.id] ? 'bg-tint text-on-tint' : 'border border-line', i === s.at && 'ring-2 ring-brand')}>
                {i + 1}{study.flags.includes(o.id) && <Flag className="absolute top-1 right-1 size-3 fill-current text-danger" aria-hidden />}
              </button>
            ))}
          </div>
          <Button variant="primary" className="w-full" onClick={askFinish}>{t('Acaba i corregeix')}</Button>
        </Dialog>
      )}
      {panel === 'check' && (
        <Dialog open onClose={() => setPanel(null)} title={t('Revisa aquesta pregunta')} description={t('Contrasta-la amb la font. Al resultat final també en podràs corregir la clau.')}
          footer={<Button variant="danger" onClick={doubt}>{t('Comunica el dubte i anul·la-la')}</Button>}>
          <ContrastView q={q} />
        </Dialog>
      )}
    </>
  )
}
