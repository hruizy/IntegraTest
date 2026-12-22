import { Link } from '@tanstack/react-router'
import { ChevronRight, ClipboardList, Flag, History, RotateCcw } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { date, pct } from '@/app/lib'
import { useHistory, useStudy } from '@/app/study'
import { Badge, Button, Card, DataTable, Disclosure, Empty, Meter, PageHeader } from '@/components/ui/core'
import { partStats, percent, scopeKey } from '@/domain/quiz'
import type { Result, Session } from '@/domain/types'
import { reviewPlan, useStart } from './actions'
import { levelLabel } from './explain'

export const dueCount = (repeat: Record<string, { due: number }>) => Object.values(repeat).filter((r) => r.due <= Date.now()).length

export default function Results() {
  const { t } = useTranslation()
  const study = useStudy()
  const start = useStart()
  const data = useHistory()
  const history = data?.history
  const stats = useMemo(() => {
    const m = new Map<string, { label: string; ok: number; n: number }>()
    for (const p of partStats(history || [])) {
      const label = `${p.code.length > 5 ? study.moduleName(p.code) : p.code} · ${p.topic}`
      const a = m.get(label) || { label, ok: 0, n: 0 }
      a.ok += p.ok
      a.n += p.n
      m.set(label, a)
    }
    return [...m.values()].sort((a, b) => a.ok / a.n - b.ok / b.n)
  }, [history, study])
  if (!history) return null
  const wrong = Object.values(study.repeat).filter((r) => r.wrong).length
  const due = dueCount(study.repeat)
  const review = [
    { key: 'due', n: due, label: t('Per repassar avui'), icon: RotateCcw }, { key: 'errors', n: wrong, label: t('Errors i omissions'), icon: History },
    { key: 'flags', n: study.flags.length, label: t('Marcades'), icon: Flag },
  ] as const
  return (
    <>
      <PageHeader title={t('Resultats')}>{t('Els errors tornen l’endemà. Després de cada encert, al cap de 2, 4, 8, 16 i 30 dies.')}</PageHeader>
      <div className="mb-8 grid gap-3 sm:grid-cols-3">
        {review.map(({ key, n, label, icon: Icon }) => (
          <button key={key} type="button" disabled={!n} onClick={() => start(reviewPlan(key), 'practice')}
            className="flex items-center gap-4 rounded-card border border-line bg-surface p-4 text-left transition-colors enabled:hover:border-field disabled:opacity-60">
            <span className="grid size-11 place-items-center rounded-xl bg-tint text-on-tint"><Icon className="size-5" aria-hidden /></span>
            <span><strong className="block font-display text-2xl leading-none">{n}</strong><span className="text-sm text-soft">{label}</span></span>
            {n > 0 && <ChevronRight className="ml-auto size-5 text-soft" aria-hidden />}
          </button>
        ))}
      </div>
      {!history.length ? (
        <Empty icon={ClipboardList} title={t('Encara no hi ha resultats')} action={<Button asChild variant="primary"><Link to="/estudi/test">{t('Crea un test')}</Link></Button>}>{t('Quan acabis una sessió, en veuràs aquí la nota i l’evolució.')}</Empty>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[1.3fr_1fr]">
          <section>
            <h2 className="mb-3 text-xl font-bold">{t('Historial')}</h2>
            <HistoryList history={history} />
          </section>
          <section>
            <h2 className="mb-3 text-xl font-bold">{t('Encerts per tema')}</h2>
            <Card className="space-y-4">
              {stats.slice(0, 8).map((s) => <StatRow key={s.label} {...s} />)}
              {stats.length > 8 && <Disclosure title={t('Tots els temes')} className="border-0"><div className="space-y-4">{stats.slice(8).map((s) => <StatRow key={s.label} {...s} />)}</div></Disclosure>}
            </Card>
            <Disclosure className="mt-4" title={t('Calendari de repàs per concepte')}>
              <DataTable caption={t('Calendari de repàs per concepte')} head={[t('Objectiu'), t('Ratxa'), t('Propera revisió')]}
                rows={Object.entries(study.repeat).sort((a, b) => a[1].due - b[1].due).map(([id, r]) => [study.question(id)?.goal || '—', r.streak, date(r.due)])} />
            </Disclosure>
          </section>
        </div>
      )}
    </>
  )
}
export const StatRow = ({ label, ok, n }: { label: string; ok: number; n: number }) => (
  <div>
    <div className="mb-1 flex justify-between gap-3 text-sm"><span className="font-medium">{label}</span><span className="shrink-0 text-soft tabular-nums">{ok}/{n}</span></div>
    <Meter value={ok} max={n} label={label} />
  </div>
)

function HistoryList({ history }: { history: Session[] }) {
  const { t } = useTranslation()
  const row = (s: Session, i: number) => {
    const r = s.result as Result
    const key = scopeKey(s)
    const previous = r.n ? history.slice(i + 1).find((x) => x.result?.n && scopeKey(x) === key) : undefined
    const change = previous ? (percent(r) ?? 0) - (percent(previous.result as Result) ?? 0) : null
    return (
      <li key={s.id}>
        <Link to="/estudi/resultats/$id" params={{ id: s.id }} className="flex items-center gap-4 px-4 py-3 hover:bg-sunken">
          <span className="w-12 shrink-0 font-display text-xl font-bold tabular-nums">{r.grade}</span>
          <span className="min-w-0 flex-1">
            <strong className="block truncate">{t(s.plan.name)}</strong>
            <span className="text-sm text-soft">{date(s.end)} · {s.mode === 'exam' ? t('Examen') : t('Pràctica')} · {t(levelLabel(s.plan.level))} · {pct(percent(r))}</span>
          </span>
          {change !== null && <Badge tone={change > 0 ? 'good' : change < 0 ? 'bad' : 'sunken'} title={t('Variació respecte a l’últim intent igual')}>{change > 0 ? '+' : ''}{change.toFixed(0)}</Badge>}
        </Link>
      </li>
    )
  }
  const box = 'divide-y divide-line overflow-hidden rounded-card border border-line bg-surface'
  return (
    <>
      <ul className={box}>{history.slice(0, 10).map(row)}</ul>
      {history.length > 10 && <Disclosure className="mt-3" title={t('Sessions anteriors · {{count}}', { count: history.length - 10 })}><ul className={box}>{history.slice(10).map((s, i) => row(s, i + 10))}</ul></Disclosure>}
      <p className="mt-2 text-sm text-soft">{t('La variació compara, en punts percentuals, amb l’intent anterior de la mateixa selecció, nivell i mode.')}</p>
    </>
  )
}
