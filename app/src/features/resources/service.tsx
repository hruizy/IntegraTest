import { CheckCheck, ClipboardCopy, ExternalLink, OctagonAlert, Pencil, Phone, Plus, Star, Trash2, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { attempt, copy, date } from '@/app/lib'
import { useGo } from '@/app/param'
import { useRows, useStudy } from '@/app/study'
import { Badge, Button, Callout, cn, Disclosure, Field, Input, Select, Textarea } from '@/components/ui/core'
import { confirm, Dialog } from '@/components/ui/dialog'
import { db, one, put, remove, type ServiceMeta } from '@/data/db'
import { zServiceContent } from '@/data/schemas'
import { access, allServices, contactParts, entries, firstPhone, type LocalService, needs, people, plainText, REVIEWED, type Service, type ServiceContent, sourceLabel, towns, where } from '@/domain/resources'
import { check, DAY, norm, uid } from '@/domain/text'
import { setProposal } from '../classroom/proposal'
import { remoteReady } from '../classroom/remote'
import { togglePick, usePicked } from './selection'

export const useServices = () => {
  const local = useRows('services')
  return useMemo(() => allServices(local || []), [local])
}
export function reviewState(r: Service, meta?: ServiceMeta) {
  const last = meta?.verified || r.date || Date.parse(r.doc ? '2026-11-08' : '2026-12-18')
  return { last, old: Date.now() - last > 180 * DAY, issue: meta?.issue }
}

export const Contact = ({ text }: { text: string }) => (
  <>{contactParts(text).map((p, i) => (p.href ? <a key={i} href={p.href} className="font-semibold whitespace-nowrap text-brand underline underline-offset-3">{p.text}</a> : <span key={i}>{p.text}</span>))}</>
)
const Source = ({ s: [label, url] }: { s: [string, string] }) => (
  <a href={url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className="inline-flex items-center gap-1 font-medium text-brand underline underline-offset-3">{label}<ExternalLink className="size-3.5" aria-hidden /></a>
)
export const CallButton = ({ r, className }: { r: Service; className?: string }) => {
  const { t } = useTranslation()
  const p = firstPhone(r)
  return p ? <Button asChild variant="primary" className={className}><a href={p.href}><Phone />{t('Truca')} <span className="tabular-nums">{p.text}</span></a></Button> : null
}
export function PickButton({ r, size = 'md' }: { r: Service; size?: 'sm' | 'md' }) {
  const { t } = useTranslation()
  const on = usePicked().includes(r.id)
  return <Button size={size} variant={on ? 'tint' : 'secondary'} aria-pressed={on} aria-label={t('Selecciona «{{title}}»', { title: r.title })} onClick={() => togglePick(r.id)}>{on ? <CheckCheck /> : <Plus />}{on ? t('Triada') : t('Selecciona')}</Button>
}

/** Fitxa completa. Es pot fer servir des de qualsevol pantalla. */
export function ServiceDialog({ id, onClose, onOpen, extra }: { id: string; onClose: () => void; onOpen?: (id: string) => void; extra?: (r: Service) => React.ReactNode }) {
  const { t } = useTranslation()
  const { pid } = useStudy()
  const go = useGo()
  const all = useServices()
  const meta = useRows('serviceMeta')?.find((m) => m.id === id)
  const favorites = useRows('favorites')
  const [mode, setMode] = useState<'view' | 'fav' | 'issue' | 'edit'>('view')
  const [text, setText] = useState('')
  const r = all.find((x) => x.id === id)
  if (!r) return null
  const favorite = favorites?.find((f) => f.id === id)
  const folders = [...new Set((favorites || []).map((f) => f.folder))].sort()
  const variants = entries.filter((x) => x.group === r.group && x.id !== r.id)
  const state = reviewState(r, meta)
  if (mode === 'edit') return <ServiceEditor service={r} onClose={() => setMode('view')} />
  if (mode === 'fav')
    return (
      <Dialog open onClose={() => setMode('view')} title={t('Desa als favorits')} description={r.title}
        footer={<>
          {favorite && <Button variant="danger" onClick={() => attempt(async () => { await remove('favorites', pid, id); setMode('view') })}>{t('Treu dels favorits')}</Button>}
          <Button variant="primary" onClick={() => attempt(async () => { check(text.trim(), 'Escriu un nom de carpeta.'); await put('favorites', pid, { id, folder: text.trim() }); setMode('view') })}>{t('Desa')}</Button>
        </>}>
        <Field label={t('Carpeta')}>{(fid) => <Input id={fid} list="folders" maxLength={60} value={text} onChange={(e) => setText(e.target.value)} />}</Field>
        <datalist id="folders">{folders.map((f) => <option key={f} value={f} />)}</datalist>
        {folders.length > 0 && <div className="flex flex-wrap gap-2">{folders.map((f) => <Button key={f} size="sm" onClick={() => setText(f)}>{f}</Button>)}</div>}
      </Dialog>
    )
  if (mode === 'issue')
    return (
      <Dialog open onClose={() => setMode('view')} title={t('Què cal revisar?')} description={r.title}
        footer={<>
          {remoteReady && <Button onClick={() => attempt(() => { check(text.trim(), 'Escriu què cal revisar.'); setProposal({ kind: 'issue', content: { title: r.title, description: text.trim(), url: r.sources[0][1] } }); go('/estudi/classe', { proposta: '1' }) })}><Users />{t('Proposa-ho al grup')}</Button>}
          <Button variant="primary" onClick={() => attempt(async () => { check(text.trim(), 'Escriu què cal revisar.'); await put('serviceMeta', pid, { ...meta, id, issue: text.trim() }); setMode('view') })}>{t('Anota-ho al meu perfil')}</Button>
        </>}>
        <Field label={t('Explica què ha canviat')} hint={t('Sense dades personals.')}>{(fid) => <Textarea id={fid} value={text} onChange={(e) => setText(e.target.value)} />}</Field>
      </Dialog>
    )
  return (
    <Dialog open onClose={onClose} title={r.title} description={`${where(r)} · ${t(access[r.via])}`}
      footer={<>{extra?.(r)}<PickButton r={r} /><CallButton r={r} /></>}>
      {r.alert && <Callout tone="warn">{r.alert}</Callout>}
      {state.issue && <Callout tone="warn"><strong>{t('Avís personal pendent')}</strong><br />{state.issue}</Callout>}
      {r.personal && <Callout>{t('Aportació sense validació institucional. Confirma la font.')}</Callout>}
      {state.old && <Callout tone="warn">{t('Fa més de sis mesos de l’última revisió. Confirma les dades.')}</Callout>}
      <section className="rounded-2xl bg-tint p-4 text-on-tint">
        <h3 className="font-bold">{t('Primer pas')}</h3><p>{r.how}</p>
        <p className="mt-2 text-[1.05rem] [&_a]:text-on-tint"><Contact text={r.contact} /></p>
      </section>
      <section><h3 className="font-bold">{t('A qui s’adreça?')}</h3><p>{r.who}</p></section>
      <section><h3 className="font-bold">{t('Què ofereix?')}</h3><p>{r.what}</p></section>
      {r.note && <Callout>{r.note}</Callout>}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => { setText(favorite?.folder || t('Per consultar')); setMode('fav') }}><Star className={cn(favorite && 'fill-current text-brand')} />{favorite ? favorite.folder : t('Desa')}</Button>
        <Button size="sm" onClick={() => attempt(() => copy(plainText(r)))}><ClipboardCopy />{t('Copia')}</Button>
        <Button size="sm" onClick={() => { setText(meta?.issue || ''); setMode('issue') }}><OctagonAlert />{t('Informa d’un canvi')}</Button>
        <Button size="sm" onClick={() => attempt(async () => {
          if (await confirm({ title: t('Has contrastat les dades?'), body: t('Es desarà la data d’avui i es tancarà l’avís personal.'), action: t('Sí, ho he comprovat') })) await put('serviceMeta', pid, { id, verified: Date.now() })
        })}><CheckCheck />{t('Ho he comprovat')}</Button>
        {r.personal && <>
          <Button size="sm" onClick={() => setMode('edit')}><Pencil />{t('Edita')}</Button>
          {remoteReady && <Button size="sm" onClick={() => { const { title, who, what, how, contact, town, via, people: p, needs: n, sources } = r; setProposal({ kind: 'service', content: { title, who, what, how, contact, town, via, people: p, needs: n, sources } }); go('/estudi/classe', { proposta: '1' }) }}><Users />{t('Proposa-la al grup')}</Button>}
          <Button size="sm" variant="danger" onClick={() => attempt(async () => {
            const row = await one('services', pid, id)
            await db.transaction('rw', [db.services, db.favorites, db.serviceMeta], async () => { await remove('services', pid, id); await remove('favorites', pid, id); await remove('serviceMeta', pid, id) })
            onClose()
            toast(t('Fitxa esborrada.'), { action: { label: t('Desfés'), onClick: () => { if (row) void put('services', pid, row) } } })
          })}><Trash2 />{t('Esborra')}</Button>
        </>}
      </div>
      {variants.length > 0 && onOpen && <Disclosure title={t('Altres guies per a aquest servei')}><div className="flex flex-wrap gap-2">{variants.map((v) => <Button key={v.id} size="sm" onClick={() => onOpen(v.id)}>{towns[v.town]}</Button>)}</div></Disclosure>}
      <Disclosure title={t('Fonts i vigència')}>
        <ul className="space-y-1.5">{r.sources.map((s) => <li key={s[1]}><Source s={s} /></li>)}{r.extra && <li>{t('Ampliació web')} · <Source s={r.extra} /></li>}{r.check && <li>{t('Telèfon municipal contrastat el {{date}}', { date: REVIEWED })} · <Source s={r.check} /></li>}</ul>
        <p className="mt-3 text-sm text-soft">{sourceLabel(r)}{meta?.verified && ` · ${t('Revisat per tu el {{date}}', { date: date(meta.verified) })}`}</p>
        <p className="mt-1 text-sm text-soft">{t('Confirma requisits, adreça, places i horaris amb el servei.')}</p>
      </Disclosure>
    </Dialog>
  )
}

const BLANK: ServiceContent = { title: '', who: '', what: '', how: '', contact: '', town: 'B', via: 'directe', people: 'tothom', needs: 'general', sources: [['Font del servei', '']] }
export async function saveService(pid: string, local: LocalService[], content: unknown, id = '', fromGroup = false) {
  const r = zServiceContent.safeParse(content)
  check(r.success, 'Completa tots els camps i indica una font que comenci per https://.')
  const c = r.data as ServiceContent
  check(!local.some((s) => s.id !== id && norm(s.title) === norm(c.title) && s.town === c.town), 'Ja tens aquesta fitxa al perfil.')
  const item: LocalService = { ...c, id: id || uid(), date: Date.now(), ...(fromGroup ? { fromGroup } : {}) }
  await put('services', pid, item)
  if (id) await remove('serviceMeta', pid, id)
  return item.id
}
export function ServiceEditor({ service, town, onClose }: { service?: Service; town?: string; onClose: (id?: string) => void }) {
  const { t } = useTranslation()
  const { pid } = useStudy()
  const local = useRows('services')
  const [x, setX] = useState<ServiceContent>(() => (service ? { title: service.title, who: service.who, what: service.what, how: service.how, contact: service.contact, town: service.town, via: service.via, people: service.people, needs: service.needs, sources: service.sources } : { ...BLANK, town: town || 'B' }))
  const text = (key: 'title' | 'who' | 'what' | 'how' | 'contact', label: string) => <Field label={label}>{(id) => <Input id={id} maxLength={700} value={x[key]} onChange={(e) => setX({ ...x, [key]: e.target.value })} />}</Field>
  const pick = (key: 'town' | 'via' | 'people' | 'needs', label: string, map: Record<string, string>) => <Field label={label}>{(id) => <Select id={id} value={x[key]} onChange={(e) => setX({ ...x, [key]: e.target.value })} options={Object.entries(map).map(([k, v]): [string, string] => [k, t(v)])} />}</Field>
  return (
    <Dialog open onClose={() => onClose()} title={service ? t('Edita la fitxa') : t('Afegeix un recurs')} description={t('Només informació pública del servei.')}
      footer={<Button variant="primary" onClick={() => attempt(async () => onClose(await saveService(pid, local || [], { ...x, sources: [[x.sources[0][0], x.sources[0][1].trim()]] }, service?.id, service?.fromGroup)))}>{t('Desa')}</Button>}>
      {text('title', t('Nom del servei'))}
      <div className="grid gap-4 sm:grid-cols-2">
        {pick('town', t('Municipi'), { ...towns, CAT: 'Catalunya' })}{pick('via', t('Primer contacte'), access)}{pick('people', t('Col·lectiu principal'), people)}{pick('needs', t('Necessitat'), needs)}
      </div>
      {text('who', t('A qui s’adreça?'))}{text('what', t('Què ofereix?'))}{text('how', t('Primer pas'))}{text('contact', t('Contacte públic'))}
      <Field label={t('Pàgina web de la font')}>{(id) => <Input id={id} type="url" placeholder="https://" value={x.sources[0][1]} onChange={(e) => setX({ ...x, sources: [['Font del servei', e.target.value]] })} />}</Field>
    </Dialog>
  )
}

export function ServiceCard({ group, onOpen }: { group: Service[]; onOpen: (id: string) => void }) {
  const { t } = useTranslation()
  const r = group[0]
  const phone = firstPhone(r)
  return (
    <article className="flex h-full flex-col rounded-card border border-line bg-surface p-4 sm:p-5">
      <p className="mb-2 flex flex-wrap gap-1.5"><Badge>{group.length > 1 ? t('{{count}} guies locals', { count: group.length }) : where(r)}</Badge><Badge tone="peach">{t(access[r.via])}</Badge>{r.alert && <Badge tone="warn">{t('Cal confirmar')}</Badge>}</p>
      <h3 className="text-lg font-bold"><button type="button" className="text-left underline-offset-4 hover:underline" onClick={() => onOpen(r.id)}>{r.title}</button></h3>
      <p className="mt-1 line-clamp-3">{r.what}</p>
      <p className="mt-1 mb-4 line-clamp-2 text-sm text-soft">{r.who}</p>
      <div className="mt-auto flex flex-wrap gap-2">
        <Button size="sm" variant="tint" onClick={() => onOpen(r.id)}>{t('Obre la fitxa')}</Button>
        <PickButton r={r} size="sm" />
        {phone && <Button asChild size="sm" variant="ghost" className="ml-auto"><a href={phone.href} aria-label={`${t('Truca')} ${phone.text} · ${r.title}`}><Phone />{phone.text}</a></Button>}
      </div>
    </article>
  )
}
