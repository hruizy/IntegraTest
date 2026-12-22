import { ClipboardCopy, CircleHelp, Compass, Download, EllipsisVertical, FolderHeart, ListChecks, Phone, Plus, Printer, Search, SlidersHorizontal, X } from 'lucide-react'
import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { attempt, copy, downloadText } from '@/app/lib'
import { useGo } from '@/app/param'
import { useRows } from '@/app/study'
import { Badge, Button, Callout, cn, Disclosure, Empty, Field, Input, PageHeader, Select } from '@/components/ui/core'
import { Dialog } from '@/components/ui/dialog'
import { Menu } from '@/components/ui/menu'
import { access, type Filters, findServices, needs, offices, paths, people, PRESETS, recullCount, REVIEWED, sheetText, towns, webCount, where } from '@/domain/resources'

import { clearPicked, togglePick, usePicked } from './selection'
import { Contact, ServiceCard, ServiceDialog, ServiceEditor, useServices } from './service'

// Es conserva en tornar d’una altra pantalla, però no es desa enlloc.
let memory: Filters & { folder?: string } = {}
export const presetFilters = (f: Filters) => { memory = f }

export default function Directory() {
  const { t } = useTranslation()
  const go = useGo()
  const all = useServices()
  const favorites = useRows('favorites')
  const picked = usePicked()
  const [filters, setState] = useState(memory)
  const [shown, setShown] = useState(12)
  const [open, setOpen] = useState('')
  const [panel, setPanel] = useState<'filters' | 'selection' | 'guide' | 'new' | null>(null)
  const set = (patch: typeof filters) => { setShown(12); setState((f) => { memory = { ...f, ...patch }; return memory }) }
  const query = useDeferredValue(filters.q || '')
  const folders = [...new Set((favorites || []).map((f) => f.folder))].sort()
  const results = useMemo(() => {
    const only = filters.folder ? new Set((favorites || []).filter((f) => filters.folder === '*' || f.folder === filters.folder).map((f) => f.id)) : undefined
    return findServices({ ...filters, q: query, only }, all)
  }, [filters, query, all, favorites])
  const office = filters.town ? offices(filters.town) : undefined
  const selects = [
    ['town', t('Municipi'), t('Tots els municipis'), towns], ['person', t('Col·lectiu'), t('Tots els col·lectius'), people], ['need', t('Necessitat'), t('Totes les necessitats'), needs],
    ['via', t('Primer contacte'), t('Tots els canals'), access], ['source', t('Procedència'), t('Totes les fonts'), { doc: 'Recull original', web: 'Ampliació web', local: 'Afegides per mi' }],
  ] as const
  const chips = [
    ...selects.flatMap(([k, , , map]) => (filters[k] ? [{ k, label: t((map as Record<string, string>)[filters[k] as string]) }] : [])),
    ...(filters.folder ? [{ k: 'folder' as const, label: filters.folder === '*' ? t('Favorits') : filters.folder }] : []),
  ]
  const clear = () => { memory = {}; setState({}); setShown(12) }
  return (
    <>
      <PageHeader title={t('Recursos')} actions={<>
        <Button onClick={() => setPanel('selection')}><ListChecks />{t('Selecció')}{picked.length > 0 && <Badge>{picked.length}</Badge>}</Button>
        <Menu trigger={<Button size="icon" aria-label={t('Més opcions')}><EllipsisVertical /></Button>} items={[{ label: t('Afegeix un recurs'), icon: Plus, onSelect: () => setPanel('new') }, { label: t('Abans de derivar'), icon: CircleHelp, onSelect: () => setPanel('guide') }]} />
      </>} />
      <Emergency onLines={() => set({ q: '', town: '', person: '', need: 'urgent', via: '', source: '', folder: '' })} />

      <div className="mt-4 flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-soft" aria-hidden />
          <Input type="search" autoComplete="off" spellCheck={false} className="h-13 rounded-2xl pl-11 text-lg" aria-label={t('Què necessita la persona?')} placeholder={t('Què necessita la persona?')} value={filters.q || ''} onChange={(e) => set({ q: e.target.value })} />
        </div>
        <Button size="lg" className="rounded-2xl px-4 lg:hidden" onClick={() => setPanel('filters')} aria-label={t('Filtres')}><SlidersHorizontal />{chips.length > 0 && <Badge>{chips.length}</Badge>}</Button>
      </div>
      <div className="mt-3 hidden grid-cols-3 gap-3 lg:grid xl:grid-cols-5">
        {selects.map(([k, label, any, map]) => <Select key={k} aria-label={label} value={filters[k] || ''} onChange={(e) => set({ [k]: e.target.value })} options={[['', any], ...Object.entries(map).map(([v, l]): [string, string] => [v, t(l)])]} />)}
      </div>
      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {favorites && favorites.length > 0 && <Chip on={filters.folder === '*'} onClick={() => set({ folder: filters.folder === '*' ? '' : '*' })}><FolderHeart className="size-4" aria-hidden />{t('Favorits')}</Chip>}
        {PRESETS.map(([k, l]) => <Chip key={k} on={filters.need === k} onClick={() => set({ need: filters.need === k ? '' : k })}>{t(l)}</Chip>)}
      </div>
      {folders.length > 1 && filters.folder && <div className="mt-2 flex flex-wrap gap-2">{folders.map((f) => <Chip key={f} on={filters.folder === f} onClick={() => set({ folder: filters.folder === f ? '*' : f })}>{f}</Chip>)}</div>}

      {office && !filters.folder && (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-card bg-tint px-5 py-4 text-on-tint">
          <p className="min-w-56 flex-1"><strong>{t('Per on començar a {{town}}?', { town: towns[filters.town as string] })}</strong><br />{t('Serveis Socials pot fer una primera valoració.')}</p>
          <Button onClick={() => setOpen(office.id)}>{t('Contacta amb Serveis Socials')}</Button>
        </div>
      )}
      {filters.town && <Paths town={filters.town} onOpen={setOpen} />}

      <div className="mt-6 mb-3 flex flex-wrap items-center gap-2" aria-live="polite">
        <h2 className="mr-2 text-xl font-bold">{t('{{count}} resultats', { count: results.length })}</h2>
        {chips.map((c) => <button key={c.k} type="button" onClick={() => set({ [c.k]: '' })} aria-label={t('Treu el filtre {{name}}', { name: c.label })} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-sunken px-3 text-sm font-medium">{c.label}<X className="size-3.5" aria-hidden /></button>)}
        {(chips.length > 0 || filters.q) && <Button size="sm" variant="ghost" onClick={clear}>{t('Neteja')}</Button>}
      </div>
      {results.length ? (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{results.slice(0, shown).map((g) => <li key={g[0].id}><ServiceCard group={g} onOpen={setOpen} /></li>)}</ul>
      ) : (
        <Empty icon={Search} title={t('Cap servei amb aquests filtres')} action={<><Button variant="primary" onClick={clear}>{t('Torna a començar')}</Button><Button onClick={() => go('/recursos/orienta')}><Compass />{t('Orienta una situació')}</Button></>}>{t('Prova una paraula més general o treu un filtre.')}</Empty>
      )}
      {results.length > shown && <Button className="mt-4 w-full" onClick={() => setShown(shown + 12)}>{t('Mostra’n més ({{count}})', { count: results.length - shown })}</Button>}
      <p className="mt-8 text-sm text-soft">{recullCount > 0 && `${t('Recull de novembre de 2026 · {{count}} fitxes.', { count: recullCount })} `}{t('Ampliació web del {{date}} · {{count}} fitxes. Confirma sempre requisits i disponibilitat.', { date: REVIEWED, count: webCount })}</p>

      {open && <ServiceDialog id={open} onClose={() => setOpen('')} onOpen={setOpen} />}
      {panel === 'new' && <ServiceEditor town={filters.town} onClose={(id) => { setPanel(null); if (id) setOpen(id) }} />}
      {panel === 'selection' && <SelectionDialog onClose={() => setPanel(null)} onOpen={setOpen} />}
      {panel === 'guide' && <GuideDialog onClose={() => setPanel(null)} />}
      {panel === 'filters' && (
        <Dialog open onClose={() => setPanel(null)} title={t('Filtres')} footer={<><Button variant="ghost" onClick={clear}>{t('Neteja')}</Button><Button variant="primary" className="flex-1" onClick={() => setPanel(null)}>{t('Mostra {{count}} resultats', { count: results.length })}</Button></>}>
          {selects.map(([k, label, any, map]) => <Field key={k} label={label}>{(id) => <Select id={id} value={filters[k] || ''} onChange={(e) => set({ [k]: e.target.value })} options={[['', any], ...Object.entries(map).map(([v, l]): [string, string] => [v, t(l)])]} />}</Field>)}
        </Dialog>
      )}
    </>
  )
}
const Chip = ({ on, ...p }: React.ComponentProps<'button'> & { on: boolean }) => (
  <button type="button" aria-pressed={on} className={cn('inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition-colors', on ? 'border-brand bg-brand text-on-brand' : 'border-line bg-surface hover:border-field')} {...p} />
)

/** Telèfons d’urgència, sempre visibles. */
export function Emergency({ onLines }: { onLines?: () => void }) {
  const { t } = useTranslation()
  const lines: [string, string, string][] = [['Salut', '061', '061'], ['Infància', '116 111', '116111'], ['Violència masclista', '900 900 120', '900900120']]
  return (
    <aside aria-label={t('Telèfons d’urgència')} className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-card bg-bad px-4 py-3 text-on-bad">
      <a href="tel:112" className="flex min-h-10 items-center gap-2 text-lg font-bold underline-offset-4 hover:underline"><Phone className="size-5" aria-hidden />{t('Perill immediat? Truca al 112')}</a>
      <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm">{lines.map(([l, n, tel]) => <span key={n}>{t(l)} <a className="font-bold whitespace-nowrap underline underline-offset-3" href={`tel:${tel}`}>{n}</a></span>)}</span>
      {onLines && <button type="button" onClick={onLines} className="min-h-9 text-sm font-semibold underline underline-offset-4">{t('Més línies d’ajuda')}</button>}
    </aside>
  )
}

function Paths({ town, onOpen }: { town: string; onOpen: (id: string) => void }) {
  const { t } = useTranslation()
  const routes = paths(town)
  if (!routes.length) return null
  return (
    <Disclosure className="mt-3" title={t('Itineraris de feina i formació a {{town}}', { town: towns[town] })}>
      <div className="grid gap-4 md:grid-cols-2">
        {routes.map((r) => (
          <section key={r.title}><h3 className="font-bold">{t(r.title)}</h3><p className="mb-2 text-[0.95rem] text-soft">{t(r.text)}</p><div className="flex flex-wrap gap-2">{r.services.map((s) => <Button key={s.id} size="sm" className="shrink text-left whitespace-normal" onClick={() => onOpen(s.id)}>{s.title}</Button>)}</div></section>
        ))}
      </div>
    </Disclosure>
  )
}

function SelectionDialog({ onClose, onOpen }: { onClose: () => void; onOpen: (id: string) => void }) {
  const { t } = useTranslation()
  const all = useServices()
  const ids = usePicked()
  const list = ids.map((id) => all.find((r) => r.id === id)).filter((r) => !!r)
  const [printing, setPrinting] = useState(false)
  useEffect(() => {
    if (!printing) return
    const done = () => setPrinting(false)
    addEventListener('afterprint', done)
    const timer = setTimeout(() => window.print(), 100)
    return () => { removeEventListener('afterprint', done); clearTimeout(timer) }
  }, [printing])
  return (
    <Dialog open onClose={onClose} title={t('Full d’orientació')} description={t('La selecció és temporal: desa-la o copia-la abans de tancar l’aplicació.')}
      footer={list.length > 0 && <>
        <Button onClick={() => attempt(() => copy(sheetText(list)))}><ClipboardCopy />{t('Copia')}</Button>
        <Button onClick={() => downloadText(sheetText(list), 'Recursos-IntegraTest.txt')}><Download />TXT</Button>
        <Button variant="primary" onClick={() => setPrinting(true)}><Printer />{t('Imprimeix')}</Button>
      </>}>
      {list.length ? (
        <>
          <ul className="space-y-2">
            {list.map((r) => (
              <li key={r.id} className="flex items-start gap-3 rounded-2xl bg-sunken p-4">
                <div className="min-w-0 flex-1"><button type="button" className="text-left font-semibold underline-offset-4 hover:underline" onClick={() => { onClose(); onOpen(r.id) }}>{r.title}</button><p className="text-sm text-soft">{where(r)}</p><p className="text-[0.95rem]"><Contact text={r.contact} /></p></div>
                <Button size="icon" variant="ghost" aria-label={t('Treu «{{title}}»', { title: r.title })} onClick={() => togglePick(r.id)}><X /></Button>
              </li>
            ))}
          </ul>
          <Button size="sm" variant="ghost" onClick={clearPicked}>{t('Buida la selecció')}</Button>
        </>
      ) : <Callout>{t('Selecciona fitxes per preparar un full de contactes.')}</Callout>}
      {printing && createPortal(<div className="print-only print-sheet whitespace-pre-wrap">{sheetText(list)}</div>, document.body)}
    </Dialog>
  )
}

function GuideDialog({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation()
  const steps = [
    'Acorda amb la persona què necessita i quin pas vol fer. Pregunta per barreres de mobilitat, idioma o accessibilitat.',
    'Filtra pel municipi de referència, la necessitat i, si escau, el col·lectiu. La guia municipal pot incloure un servei d’un altre municipi.',
    'Confirma amb el servei l’àrea de cobertura, requisits, cost, horaris, llista d’espera i si cal una derivació professional.',
    'Prepara una selecció de contactes i acorda el seguiment. Utilitza els protocols del centre i els canals autoritzats per tractar dades personals.',
  ]
  return (
    <Dialog open onClose={onClose} title={t('Abans de derivar')}>
      <ol className="list-decimal space-y-3 pl-5">{steps.map((s) => <li key={s}>{t(s)}</li>)}</ol>
      <Callout>{t('El cercador orienta. No valora si la persona compleix els requisits, no tramita cites ni envia derivacions.')}</Callout>
      <p className="text-sm text-soft">{t('Les dades del recull són del 5 i el 8 de novembre de 2026. Els telèfons dels cinc serveis socials municipals i les fitxes web es van contrastar el {{date}}. No s’ha fet comprovació telefònica.', { date: REVIEWED })}</p>
    </Dialog>
  )
}
