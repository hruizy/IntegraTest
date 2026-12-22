import { Link } from '@tanstack/react-router'
import { ArrowRight, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { attempt, date } from '@/app/lib'
import { useGo } from '@/app/param'
import { useRows, useStudy } from '@/app/study'
import { Badge, Button, Meter, PageHeader } from '@/components/ui/core'
import { put, remove } from '@/data/db'
import { type Attempt, caseById, CASES, STAGES } from '@/domain/cases'
import { towns } from '@/domain/resources'
import { uid } from '@/domain/text'

export function useNewAttempt() {
  const { pid } = useStudy()
  const go = useGo()
  return (id: string) => attempt(async () => {
    const s: Attempt = { id: uid(), case: id, date: Date.now(), step: 0, notes: {}, decisions: {}, links: [], ratings: {} }
    await put('attempts', pid, s)
    go(`/practica/casos/${s.id}`)
  })
}
export default function Cases() {
  const { t } = useTranslation()
  const { pid } = useStudy()
  const begin = useNewAttempt()
  const attempts = useRows('attempts')
  return (
    <>
      <PageHeader title={t('Casos pràctics')}>{t('Pren decisions, contrasta serveis del territori i acaba amb un pla editable. Totes les dades són fictícies.')}</PageHeader>
      {!!attempts?.length && (
        <section className="mb-8">
          <h2 className="mb-3 text-xl font-bold">{t('Els meus intents')}</h2>
          <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
            {attempts.sort((a, b) => b.date - a.date).map((s) => (
              <li key={s.id} className="flex items-center gap-2 pr-2">
                <Link to="/practica/casos/$id" params={{ id: s.id }} className="flex min-w-0 flex-1 items-center gap-4 px-4 py-3 hover:bg-sunken">
                  <span className="min-w-0 flex-1"><strong className="block truncate">{caseById(s.case)?.title}</strong><span className="text-sm text-soft">{date(s.date)} · {t(STAGES[s.step])}</span>
                    <Meter className="mt-2 max-w-60" value={s.step + 1} max={6} label={t('Progrés')} /></span>
                  <ArrowRight className="size-5 shrink-0 text-soft" aria-hidden />
                </Link>
                <Button size="icon" variant="ghost" aria-label={t('Esborra l’intent')} onClick={() => attempt(async () => { await remove('attempts', pid, s.id); toast(t('Intent esborrat.'), { action: { label: t('Desfés'), onClick: () => void put('attempts', pid, s) } }) })}><Trash2 /></Button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <ul className="grid gap-4 md:grid-cols-2">
        {CASES.map((c) => (
          <li key={c.id} className="flex flex-col rounded-card border border-line bg-surface p-5 sm:p-6">
            <p className="mb-3 flex gap-1.5"><Badge>{towns[c.place]}</Badge><Badge tone="peach">{c.module}</Badge></p>
            <h2 className="text-xl font-bold">{c.title}</h2>
            <p className="mt-2 mb-5">{c.story}</p>
            <Button className="mt-auto self-start" variant="primary" onClick={() => begin(c.id)}>{t('Comença el cas')}</Button>
          </li>
        ))}
      </ul>
    </>
  )
}
