import { Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { attempt } from '@/app/lib'
import { useRows, useStudy } from '@/app/study'
import { Badge, Button, Card, Empty, Field, Meter, Textarea } from '@/components/ui/core'
import { db, put } from '@/data/db'
import { cardDelay } from '@/domain/quiz'
import { check, DAY, uid } from '@/domain/text'
import { levelLabel, sourceName, Stem } from '../quiz/explain'
import { getDeck, setDeck } from './deck'

const RATINGS = ['Cal repassar', 'Parcial', 'Assolit'] as const

export default function Cards() {
  const { t } = useTranslation()
  const study = useStudy()
  const progress = useRows('cards')
  const [deck] = useState(getDeck)
  const [at, setAt] = useState(0)
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [tally, setTally] = useState([0, 0, 0])
  const back = <Button asChild variant="ghost" size="sm" className="-ml-2"><Link to="/estudi/repas"><ArrowLeft />{t('Repàs i agenda')}</Link></Button>
  if (!deck) return <>{back}<Empty title={t('Tria una sessió per començar')} action={<Button asChild variant="primary"><Link to="/estudi/repas">{t('Prepara una sessió')}</Link></Button>} /></>
  if (at >= deck.cards.length)
    return (
      <div className="mx-auto max-w-2xl">
        <Card className="text-center">
          <h1 className="text-3xl font-bold">{t('Bona feina!')}</h1>
          <p className="mt-2 text-soft">{t('Has repassat {{count}} targetes.', { count: at })}</p>
          <ul className="my-6 grid grid-cols-3 gap-3">{RATINGS.map((r, i) => <li key={r} className="rounded-2xl bg-sunken p-3"><strong className="block font-display text-3xl">{tally[i]}</strong><span className="text-sm">{t(r)}</span></li>)}</ul>
          <Button asChild variant="primary" onClick={() => setDeck(null)}><Link to="/estudi/repas">{t('Continua')}</Link></Button>
        </Card>
      </div>
    )
  const q = deck.cards[at]
  const essay = deck.mode === 'essay'
  const model = q.opts.find((o) => o.id === q.key)
  const streak = progress?.find((c) => c.id === q.id)?.streak || 0
  const rate = (n: 0 | 1 | 2) => attempt(async () => {
    if (essay) check(text.trim(), 'Escriu una resposta abans de consultar el model.')
    await db.transaction('rw', [db.cards, db.essays], async () => {
      if (essay) await put('essays', study.pid, { id: uid(), ask: q.ask, quote: q.quote, answer: text.trim(), rating: RATINGS[n], at: Date.now() })
      await put('cards', study.pid, { id: q.id, streak: n === 2 ? streak + 1 : 0, due: Date.now() + cardDelay(streak, n) * DAY })
    })
    setTally(tally.map((x, i) => (i === n ? x + 1 : x)))
    setAt(at + 1)
    setOpen(false)
    setText('')
    window.scrollTo(0, 0)
  })
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between">{back}<span className="font-semibold tabular-nums">{at + 1} / {deck.cards.length}</span></div>
      <Meter value={at + 1} max={deck.cards.length} label={t('Progrés')} />
      <Card className="mt-5 min-h-72">
        <p className="mb-3 flex flex-wrap gap-1.5"><Badge>{q.topic}</Badge><Badge tone="sunken">{t(levelLabel(q.level))}</Badge></p>
        <h1 className="text-xl leading-snug font-semibold sm:text-2xl"><Stem text={q.ask} /></h1>
        {essay && <Field className="mt-5" label={t('La teva resposta')}>{(id) => <Textarea id={id} className="min-h-36" value={text} onChange={(e) => setText(e.target.value)} />}</Field>}
        {open && (
          <div className="mt-5 border-t border-line pt-5" role="status">
            <h2 className="text-xl font-bold text-brand">{model?.label}</h2>
            <p className="mt-1">{model?.why}</p>
            <blockquote className="mt-4 border-l-3 border-brand pl-4 italic">{q.quote}</blockquote>
            <p className="mt-2 text-sm text-soft">{sourceName(study, q)}</p>
          </div>
        )}
      </Card>
      <div data-bar className="sticky bottom-20 mt-4 lg:bottom-4">
        {!open ? (
          <Button variant="primary" size="lg" className="w-full shadow-lg" onClick={() => attempt(() => { if (essay) check(text.trim(), 'Escriu una resposta abans de consultar el model.'); setOpen(true) })}>{essay ? t('Contrasta amb la font') : t('Gira la targeta')}</Button>
        ) : (
          <fieldset className="rounded-2xl border border-line bg-surface p-3 shadow-lg">
            <legend className="sr-only">{t('Com ha anat?')}</legend>
            <div className="grid grid-cols-3 gap-2">
              {RATINGS.map((r, i) => (
                <Button key={r} size="lg" variant={i === 2 ? 'primary' : 'secondary'} className="flex-col gap-0 px-2 py-2" onClick={() => rate(i as 0 | 1 | 2)}>
                  {t(r)}<span className="text-xs font-normal opacity-80">{t('{{count}} dies', { count: cardDelay(streak, i as 0 | 1 | 2) })}</span>
                </Button>
              ))}
            </div>
          </fieldset>
        )}
      </div>
    </div>
  )
}
