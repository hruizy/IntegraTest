import { Command } from 'cmdk'
import { BookOpen, Compass, FileText, HeartHandshake, type LucideIcon, Navigation, Plus, Search, Shapes } from 'lucide-react'
import MiniSearch from 'minisearch'
import { Dialog as D } from 'radix-ui'
import { useDeferredValue, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { attempt } from '@/app/lib'
import { SECTIONS } from '@/app/nav'
import { useGo } from '@/app/param'
import { useRows, useStudy } from '@/app/study'
import { caseById } from '@/domain/cases'
import { where } from '@/domain/resources'
import { norm } from '@/domain/text'
import { createDrawing, createNote } from '../documents/store'
import { ServiceDialog, useServices } from '../resources/service'

interface Entry { id: string; kind: 'part' | 'service' | 'note' | 'drawing' | 'case' | 'page'; title: string; hint: string; body: string; to: string; search?: Record<string, string> }
const ICONS: Record<Entry['kind'], LucideIcon> = { part: BookOpen, service: Compass, note: FileText, drawing: Shapes, case: HeartHandshake, page: Navigation }
const GROUPS: [Entry['kind'][], string][] = [[['page'], 'Seccions'], [['part'], 'Temari'], [['service'], 'Recursos'], [['note', 'drawing', 'case'], 'Els meus treballs']]
const plain = (html: string) => new DOMParser().parseFromString(html, 'text/html').body.textContent || ''

/** Cercador global. L’índex es crea en memòria i la consulta no surt del dispositiu. */
export default function Palette({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation()
  const study = useStudy()
  const go = useGo()
  const services = useServices()
  const notes = useRows('notes')
  const drawings = useRows('drawings')
  const attempts = useRows('attempts')
  const [query, setQuery] = useState('')
  const [service, setService] = useState('')
  const deferred = useDeferredValue(query)
  const pages = useMemo<Entry[]>(() => [...SECTIONS.flatMap((s) => (s.tabs || [[s.to, s.label]]).map(([to, label]) => ({ to, label }))), { to: '/estudi/importa', label: 'Afegeix apunts' }, { to: '/perfil', label: 'Perfil i dades' }, { to: '/fonts', label: 'Pla d’estudis i fonts' }]
    .map(({ to, label }) => ({ id: to, kind: 'page', title: t(label), hint: '', body: '', to })), [t])
  const { index, map } = useMemo(() => {
    const list: Entry[] = [
      ...pages,
      ...study.docs.flatMap((d) => d.parts.map((p): Entry => ({ id: p.id, kind: 'part', title: p.title, hint: `${study.moduleName(d.code)}${d.title !== study.moduleName(d.code) ? ` · ${d.title}` : ''}`, body: p.body, to: `/estudi/temari/${d.id}`, search: { apartat: p.id } }))),
      ...services.map((r): Entry => ({ id: r.id, kind: 'service', title: r.title, hint: where(r), body: r.text, to: '' })),
      ...(notes || []).map((n): Entry => ({ id: n.id, kind: 'note', title: n.title, hint: t('Document'), body: plain(n.html), to: `/documents/nota/${n.id}` })),
      ...(drawings || []).map((n): Entry => ({ id: n.id, kind: 'drawing', title: n.title, hint: t('Dibuix'), body: n.objects.map((o) => o.text || '').join(' '), to: `/documents/dibuix/${n.id}` })),
      ...(attempts || []).map((n): Entry => ({ id: n.id, kind: 'case', title: caseById(n.case)?.title || '', hint: t('Cas pràctic'), body: Object.values(n.notes).join(' '), to: `/practica/casos/${n.id}` })),
    ]
    const search = new MiniSearch<Entry>({ fields: ['title', 'hint', 'body'], processTerm: (x) => norm(x) || null, tokenize: (s) => s.split(/[^\p{L}\p{M}\d·]+/u), searchOptions: { boost: { title: 4, hint: 1.5 }, prefix: true, fuzzy: (x) => (x.length > 4 ? 0.2 : false), combineWith: 'AND' } })
    search.addAll(list)
    return { index: search, map: new Map(list.map((e) => [e.id, e])) }
  }, [study, services, notes, drawings, attempts, pages, t])
  const hits = useMemo(() => (deferred.trim() ? index.search(deferred).map((h) => map.get(h.id)).filter((e): e is Entry => !!e) : pages), [deferred, index, map, pages])
  const open = (e: Entry) => { if (e.kind === 'service') { setService(e.id); return } onClose(); go(e.to, e.search) }
  if (service) return <ServiceDialog id={service} onClose={onClose} onOpen={setService} />
  const item = 'flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 data-[selected=true]:bg-tint data-[selected=true]:text-on-tint'
  const quick: [string, () => Promise<void>][] = [
    ['Document nou', async () => go(`/documents/nota/${await createNote(study.pid, `${t('Apunts')} ${(notes?.length || 0) + 1}`)}`)],
    ['Dibuix nou', async () => go(`/documents/dibuix/${await createDrawing(study.pid, `${t('Esquema')} ${(drawings?.length || 0) + 1}`)}`)],
  ]
  return (
    <D.Root open onOpenChange={(o) => !o && onClose()}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-50 bg-scrim animate-in fade-in" />
        <D.Content aria-describedby={undefined} className="fixed inset-x-3 top-3 z-50 mx-auto max-w-xl overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl outline-none animate-in fade-in zoom-in-95 sm:top-[12vh]">
          <D.Title className="sr-only">{t('Cerca a tot IntegraTest')}</D.Title>
          <Command shouldFilter={false} label={t('Cerca a tot IntegraTest')} loop>
            <div className="flex items-center gap-3 border-b border-line px-5"><Search className="size-5 text-soft" aria-hidden />
              <Command.Input autoFocus value={query} onValueChange={setQuery} placeholder={t('Temari, recursos, documents…')} className="h-15 flex-1 bg-transparent text-lg outline-none placeholder:text-soft" />
              <D.Close className="min-h-11 rounded-lg px-2 text-sm font-semibold text-soft">{t('Tanca')}</D.Close></div>
            <Command.List className="max-h-[min(65dvh,30rem)] overflow-y-auto p-2">
              <Command.Empty className="px-4 py-8 text-center text-soft">{t('No hi ha resultats')}</Command.Empty>
              {GROUPS.map(([kinds, label]) => {
                const list = hits.filter((h) => kinds.includes(h.kind)).slice(0, deferred.trim() ? 6 : 20)
                return list.length > 0 && (
                  <Command.Group key={label} heading={t(label)} className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-sm [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-soft">
                    {list.map((e) => { const Icon = ICONS[e.kind]; return <Command.Item key={e.id} value={e.id} onSelect={() => open(e)} className={item}><Icon className="size-5 shrink-0 opacity-70" aria-hidden /><span className="min-w-0"><span className="block truncate font-medium">{e.title}</span>{e.hint && <span className="block truncate text-sm opacity-75">{e.hint}</span>}</span></Command.Item> })}
                  </Command.Group>
                )
              })}
              {!deferred.trim() && <Command.Group heading={t('Crea')} className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-sm [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-soft">{quick.map(([label, run]) => <Command.Item key={label} value={label} onSelect={() => { onClose(); void attempt(run) }} className={item}><Plus className="size-5 opacity-70" aria-hidden />{t(label)}</Command.Item>)}</Command.Group>}
            </Command.List>
          </Command>
        </D.Content>
      </D.Portal>
    </D.Root>
  )
}
