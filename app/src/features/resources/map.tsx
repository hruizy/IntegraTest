import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGo } from '@/app/param'
import { Button, cn, PageHeader } from '@/components/ui/core'
import { locale } from '@/i18n'
import { coords, distance } from '@/domain/orient'
import { offices, towns } from '@/domain/resources'
import { presetFilters } from './directory'
import { ServiceDialog } from './service'

const point = (t: string) => [(coords[t][1] - 2.41) * 1050, 35 + (42 - coords[t][0]) * 1400]
const LABELS: Record<string, [number, number]> = { B: [448, 448], L: [420, 421], P: [402, 485], T: [290, 414], I: [168, 557], M: [377, 625], S: [390, 580], C: [135, 593], A: [62, 516], G: [268, 60], R: [54, 700] }

export default function MapPage() {
  const { t } = useTranslation()
  const go = useGo()
  const [base, setBase] = useState('B')
  const [open, setOpen] = useState('')
  const order = Object.keys(coords).sort((a, b) => distance(base, a) - distance(base, b))
  const [x, y] = point(base)
  return (
    <>
      <PageHeader title={t('Mapa i distàncies')}>{t('Tria l’origen. La distància és aproximada, en línia recta entre nuclis urbans.')}</PageHeader>
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_1.1fr]">
        <svg role="img" aria-label={t('Esquema territorial, nord a dalt')} viewBox="0 0 530 730" className="max-h-[75vh] w-full rounded-card border border-line bg-tint">
          <text x="30" y="46" fontSize="18" className="fill-soft">↑ N</text>
          {order.map((k) => { const [a, b] = point(k); return <path key={k} d={`M${x} ${y} L${a} ${b}`} className="stroke-brand/40" strokeDasharray="4 7" /> })}
          {order.map((k) => {
            const [a, b] = point(k)
            const [u, v] = LABELS[k]
            return (
              // biome-ignore lint/a11y/noStaticElementInteractions: la mateixa tria és a la llista accessible
              <g key={k} className="cursor-pointer" onClick={() => setBase(k)}>
                <path d={`M${a} ${b} L${u} ${v - 6}`} className="stroke-soft/60" />
                <circle cx={a} cy={b} r={k === base ? 11 : 8} className={cn('stroke-surface', k === base ? 'fill-(--focus)' : 'fill-brand')} strokeWidth="2" />
                <text x={u} y={v} textAnchor="middle" fontSize="16" fontWeight="700" strokeWidth="5" paintOrder="stroke" className="fill-ink stroke-tint">{towns[k]}</text>
              </g>
            )
          })}
        </svg>
        <div>
          <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
            {order.map((k) => (
              <li key={k} className={cn('flex items-center gap-2 px-4 py-2', k === base && 'bg-tint text-on-tint')}>
                <button type="button" aria-pressed={k === base} onClick={() => setBase(k)} className="min-h-11 min-w-0 flex-1 text-left font-semibold">{towns[k]}</button>
                <span className="text-sm tabular-nums opacity-80">{k === base ? t('Origen') : `${distance(base, k).toLocaleString(locale(), { maximumFractionDigits: 1 })} km`}</span>
                {offices(k) && <Button size="sm" variant="ghost" aria-label={`${t('Contacte')} · ${t('Serveis Socials')} · ${towns[k]}`} onClick={() => setOpen(offices(k)?.id || '')}>{t('Contacte')}</Button>}
              </li>
            ))}
          </ul>
          <Button className="mt-4" variant="primary" onClick={() => { presetFilters({ town: base }); go('/recursos/directori') }}>{t('Cerca recursos a {{town}}', { town: towns[base] })}</Button>
          <p className="mt-4 text-sm text-soft">{t('El punt representa el municipi, no la porta del servei. Dades: GeoNames (CC BY 4.0) i Latitude.to.')}</p>
        </div>
      </div>
      {open && <ServiceDialog id={open} onClose={() => setOpen('')} onOpen={setOpen} />}
    </>
  )
}
