import { BookOpenText, Check as CheckIcon, X } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { attempt } from '@/app/lib'
import { type StudyContext, useStudy } from '@/app/study'
import { Badge, Button, Callout, cn, Disclosure } from '@/components/ui/core'
import { Dialog } from '@/components/ui/dialog'
import { contrast } from '@/domain/quiz'
import type { Question } from '@/domain/types'
import { downloadOriginal, FileImage } from '../library/reader'

/** Remarca les negacions de l’enunciat. */
export const Stem = ({ text }: { text: string }) => <>{text.split(/\b(NO|EXCEPTE)\b/g).map((x, i) => (i % 2 ? <strong key={i} className="underline decoration-2 underline-offset-4">{x}</strong> : x))}</>
export const levelLabel = (level: string) => (level === 'Mitjana' ? 'Mitjà' : level === 'Totes' ? 'Tots els nivells' : level)
export const sourceName = (study: StudyContext, q: Question) => {
  const d = study.doc(q.doc)
  return d ? `${d.title} · ${q.version} · ${study.part(q.part)?.title ?? q.topic}` : `${q.topic} · ${q.version}`
}

export function Explain({ q, answer, compact }: { q: Question; answer?: string; compact?: boolean }) {
  const { t } = useTranslation()
  const study = useStudy()
  const [source, setSource] = useState(false)
  return (
    <div className="space-y-3">
      {!compact && <p className="flex flex-wrap gap-1.5"><Badge>{q.topic}</Badge><Badge tone="sunken">{t(levelLabel(q.level))}</Badge><Badge tone="sunken">{t(q.review)}</Badge></p>}
      <ul className="space-y-2">
        {q.opts.map((o) => {
          const right = o.id === q.key
          const mine = o.id === answer
          return (
            <li key={o.id} className={cn('flex gap-3 rounded-2xl px-4 py-3', right ? 'bg-good text-on-good' : mine ? 'bg-bad text-on-bad' : 'bg-sunken')}>
              {right ? <CheckIcon className="mt-0.5 size-5 shrink-0" aria-hidden /> : <X className={cn('mt-0.5 size-5 shrink-0', !mine && 'opacity-40')} aria-hidden />}
              <div className="min-w-0">
                <strong>{o.label}</strong>
                {(right || mine) && <span className="ml-2 text-xs font-semibold opacity-80">{[right && t('Correcta'), mine && t('La teva tria')].filter(Boolean).join(' · ')}</span>}
                <p className="text-[0.95rem]">{o.why}</p>
              </div>
            </li>
          )
        })}
      </ul>
      <blockquote className="border-l-3 border-brand pl-4 italic">{q.quote}</blockquote>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-soft">
        <span>{sourceName(study, q)}</span>
        {study.part(q.part) && <Button size="sm" variant="ghost" onClick={() => setSource(true)}><BookOpenText />{t('Llegeix la font')}</Button>}
      </div>
      {q.issues && <Callout tone="warn">{t(q.issues)}</Callout>}
      {source && <SourceDialog part={q.part} quote={q.quote} onClose={() => setSource(false)} />}
    </div>
  )
}

const Marked = ({ body, quote }: { body: string; quote?: string }) => {
  const pos = quote ? body.indexOf(quote) : -1
  return (
    <div className="reading">
      {pos < 0 ? body : <>{body.slice(0, pos)}<mark className="rounded bg-lime px-0.5 text-[#17332e]">{quote}</mark>{body.slice(pos + (quote?.length || 0))}</>}
    </div>
  )
}
export function SourceDialog({ part, quote, onClose }: { part: string; quote?: string; onClose: () => void }) {
  const { t } = useTranslation()
  const study = useStudy()
  const d = study.docOfPart(part)
  const p = study.part(part)
  if (!d || !p) return null
  return (
    <Dialog open onClose={onClose} title={p.title} description={`${d.title} · ${d.version}`}
      footer={d.hasFile && <Button onClick={() => attempt(() => downloadOriginal(study.pid, d))}>{t('Desa l’original')}</Button>}>
      <FileImage d={d} />
      <Marked body={p.body} quote={quote} />
    </Dialog>
  )
}

/** Contrast literal amb la font, sense decidir per la persona. */
export function ContrastView({ q }: { q: Question }) {
  const { t } = useTranslation()
  const study = useStudy()
  const c = contrast(q, study.doc(q.doc), study.blocked.has(q.part))
  return (
    <>
      <p className="font-display text-lg font-semibold">{q.ask}</p>
      <Callout tone={c.found ? 'sunken' : 'warn'}>{t(c.conclusion)}</Callout>
      <div className="max-h-72 overflow-auto rounded-2xl bg-sunken p-4 text-[0.95rem]"><Marked body={study.part(q.part)?.body || ''} quote={q.quote} /></div>
      {c.raw && <Disclosure title={`${t('Extracció inicial')} · ${c.raw.title}`}><div className="reading text-sm">{c.raw.body}</div></Disclosure>}
      <Disclosure title={t('Opcions i justificacions')}>
        <ul className="space-y-2">{q.opts.map((o) => <li key={o.id}><strong>{o.id === q.key && `${t('Clau actual')} · `}{o.label}</strong><br />{o.why}</li>)}</ul>
      </Disclosure>
    </>
  )
}
