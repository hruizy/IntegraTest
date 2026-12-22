import { CheckCheck } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { date } from '@/app/lib'
import { useRows } from '@/app/study'
import { Badge, Button, Empty, PageHeader } from '@/components/ui/core'
import { where } from '@/domain/resources'
import { reviewState, ServiceDialog, useServices } from './service'

export default function Validity() {
  const { t } = useTranslation()
  const all = useServices()
  const meta = useRows('serviceMeta')
  const [open, setOpen] = useState('')
  if (!meta) return null
  const map = new Map(meta.map((m) => [m.id, m]))
  const rows = all.map((r) => ({ r, s: reviewState(r, map.get(r.id)) })).filter(({ r, s }) => r.alert || s.issue || s.old || r.personal || map.get(r.id)?.verified)
    .sort((a, b) => Number(!!b.s.issue) - Number(!!a.s.issue) || Number(!!b.r.alert) - Number(!!a.r.alert) || a.s.last - b.s.last)
  return (
    <>
      <PageHeader title={t('Vigència de les fitxes')}>{t('Avisos del recull, els teus apunts i les fitxes amb més de sis mesos sense revisar.')}</PageHeader>
      {rows.length ? (
        <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
          {rows.map(({ r, s }) => (
            <li key={r.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
              <div className="min-w-56 flex-1">
                <strong>{r.title}</strong><p className="text-sm text-soft">{where(r)} · {t('Revisada el {{date}}', { date: date(s.last) })}</p>
                <p className="mt-1 flex flex-wrap gap-1.5">{s.issue && <Badge tone="bad">{t('Avís personal pendent')}</Badge>}{r.alert && <Badge tone="warn">{t('Cal confirmar')}</Badge>}{s.old && <Badge tone="warn">{t('Més de sis mesos')}</Badge>}{r.personal && <Badge tone="peach">{t('Afegida per mi')}</Badge>}</p>
              </div>
              <Button size="sm" onClick={() => setOpen(r.id)}>{t('Comprova')}</Button>
            </li>
          ))}
        </ul>
      ) : <Empty icon={CheckCheck} title={t('Cap avís pendent')} />}
      {open && <ServiceDialog id={open} onClose={() => setOpen('')} onOpen={setOpen} />}
    </>
  )
}
