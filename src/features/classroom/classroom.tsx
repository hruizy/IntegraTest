import { Link } from '@tanstack/react-router'
import { CalendarDays, Check as CheckIcon, CircleAlert, Clipboard, Compass, Download, FileUp, LogOut, type LucideIcon, MessageCircleQuestion, NotebookPen, Package, QrCode, RefreshCw, RotateCcw, Settings2, Share2, Trash2, Upload } from 'lucide-react'
import { type FormEvent, useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { attempt, copy, date, download } from '@/app/lib'
import { useGo, useParam } from '@/app/param'
import { useOnline } from '@/app/shell'
import { useRows, useStudy } from '@/app/study'
import { Badge, Button, Callout, Card, Check, Disclosure, Empty, Field, Input, PageHeader, Segmented, Select } from '@/components/ui/core'
import { askText, confirm, Dialog } from '@/components/ui/dialog'
import { db, put, type UploadJob } from '@/data/db'
import { MODULES } from '@/domain/content'
import { access, needs, people, towns } from '@/domain/resources'
import { check, norm, uid } from '@/domain/text'
import { downloadOriginal, NoteDialog } from '../library/reader'
import { levelLabel } from '../quiz/explain'
import { account, copies, keepItem, keepMaterial, leave, send, shareable } from './actions'
import { getProposal, type Proposal, setProposal } from './proposal'
import { AccessError, type BoardItem, fetchBoard, fetchLibrary, getCode, invite, type Library, type Material, moderate, removeMaterial, remoteReady, revoke, SERVER, setCode, submitProposal } from './remote'

const KINDS: [BoardItem['kind'], string, LucideIcon][] = [
  ['date', 'Calendari', CalendarDays], ['question', 'Preguntes', MessageCircleQuestion], ['service', 'Serveis proposats', Compass], ['issue', 'Esmenes de recursos', CircleAlert],
]

export default function Classroom() {
  const { t } = useTranslation()
  const study = useStudy()
  const { pid } = study
  const online = useOnline()
  const me = account(study)
  const queue = useRows('queue') || []
  const [shareId, setShareId] = useParam('comparteix')
  const [proposing, setProposing] = useParam('proposta')
  const [view, setView] = useParam('vista')
  const [library, setLibrary] = useState<Library | null>(null)
  const [board, setBoard] = useState<BoardItem[] | null>(null)
  const [problem, setProblem] = useState('')
  const [busy, setBusy] = useState('')
  const [target, setTarget] = useState<Material | null>(null)
  const [panel, setPanel] = useState<'manage' | 'link' | null>(null)
  const signed = !!me

  const load = useCallback(async () => {
    const code = getCode(pid)
    if (!signed || !code) return
    setBusy('load')
    try {
      const [a, b] = await Promise.all([fetchLibrary(code), fetchBoard(code)])
      setLibrary(a)
      setBoard(b)
      setProblem('')
    } catch (e) {
      setProblem((e as Error).message)
      if (e instanceof AccessError) await leave(pid)
    } finally { setBusy('') }
  }, [pid, signed])
  useEffect(() => { setLibrary(null); setBoard(null); if (online) void load() }, [load, online])

  const run = (id: string, fn: () => Promise<unknown>) => attempt(async () => { setBusy(id); try { await fn(); await load() } finally { setBusy('') } })
  const retry = (job: UploadJob) => run(job.id, async () => { const m = await send(study, job); toast.success(t('Publicat al grup, versió {{n}}.', { n: m.revision })) })
  const admin = library?.user.role === 'admin'
  const pending = board?.filter((x) => x.status === 'pending' && (admin || x.owner === me?.id)).length || 0

  return (
    <>
      <PageHeader title={t('Grup classe')} actions={me && <>
        <Button size="icon" aria-label={t('Actualitza')} disabled={!!busy || !online} onClick={load}><RefreshCw className={busy === 'load' ? 'motion-safe:animate-spin' : ''} /></Button>
        <Button size="icon" aria-label={t('Enllaç i QR')} onClick={() => setPanel('link')}><QrCode /></Button>
        <Button size="icon" aria-label={t('Accés i membres')} onClick={() => setPanel('manage')}><Settings2 /></Button>
        <Button variant="primary" onClick={() => setShareId('nou')}><Share2 />{t('Comparteix apunts')}</Button>
      </>}>{t('Només es comparteix el que tries. Els resultats, les notes i els documents són sempre teus.')}</PageHeader>

      {!remoteReady && <Offline />}
      {remoteReady && !me && <SignIn problem={problem} />}
      {me && problem && <Callout tone="warn" className="mb-4">{t(problem)}</Callout>}
      {me && !online && <Callout className="mb-4">{t('Sense connexió. Pots estudiar les còpies desades i deixar pujades preparades.')}</Callout>}
      {queue.length > 0 && (
        <Card className="mb-5"><h2 className="font-bold">{t('Pujades pendents')}</h2>
          <ul className="divide-y divide-line">{queue.map((j) => (
            <li key={j.id} className="flex flex-wrap items-center gap-2 py-2.5"><span className="min-w-48 flex-1"><strong>{j.title}</strong>{j.error && <span className="block text-sm text-soft">{t(j.error)}</span>}</span>
              <Button size="sm" disabled={!!busy || !online || !me} onClick={() => retry(j)}><RotateCcw />{busy === j.id ? t('Pujant…') : t('Torna-ho a provar')}</Button>
              <Button size="sm" variant="ghost" onClick={() => attempt(async () => { if (await confirm({ title: t('Vols retirar la pujada?'), body: t('El teu document es conserva.'), action: t('Retira') })) await db.queue.delete([pid, j.id]) })}>{t('Retira')}</Button></li>
          ))}</ul></Card>
      )}
      {me && (
        <>
          <Segmented className="mb-5 sm:inline-flex" label={t('Vista')} value={view === 'tauler' ? 'tauler' : ''} onChange={setView} options={[['', t('Materials')], ['tauler', <span key="b">{t('Tauler i calendari')}{pending > 0 && <span className="ml-2 rounded-full bg-peach px-2 text-sm text-on-peach">{pending}</span>}</span>]]} />
          {view === 'tauler' ? board && <Board items={board} me={me.id} admin={admin} busy={!!busy} run={run} />
            : library && <Materials library={library} busy={busy} run={run} onUpdate={(m) => { setTarget(m); setShareId('nou') }} />}
          {!library && busy === 'load' && <p role="status" className="py-10 text-center text-soft">{t('Consultant el grup…')}</p>}
        </>
      )}
      <Saved />
      {panel === 'link' && <LinkDialog onClose={() => setPanel(null)} />}
      {panel === 'manage' && me && <Manage library={library} run={run} onClose={() => setPanel(null)} />}
      {me && shareId && <Share key={`${target?.id}-${shareId}-${!!study.doc(shareId)}`} docId={shareId} target={target} onClose={() => { setShareId(''); setTarget(null) }} onReady={retry} />}
      {proposing && <Propose signed={signed} onClose={() => { setProposing(''); setProposal(null) }} onSent={() => { setView('tauler'); void load() }} />}
    </>
  )
}

/** Edició sense servidor: l’intercanvi es fa amb fitxers. */
function Offline() {
  const { t } = useTranslation()
  return (
    <Card className="mb-6">
      <h2 className="text-xl font-bold">{t('Comparteix amb fitxers')}</h2>
      <p className="mt-1">{t('Pots crear un paquet amb apunts, preguntes, recursos i dates, i enviar-lo pel canal que vulgueu.')}</p>
      <Button asChild variant="primary" className="mt-4"><Link to="/perfil" search={{ apartat: 'copies' } as never}><Package />{t('Crea o importa un paquet')}</Link></Button>
    </Card>
  )
}

function SignIn({ problem }: { problem: string }) {
  const { t } = useTranslation()
  const { pid } = useStudy()
  const online = useOnline()
  const [code, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const enter = (e: FormEvent) => {
    e.preventDefault()
    void attempt(async () => {
      setBusy(true)
      try {
        const { user } = await fetchLibrary(code.trim())
        setCode(pid, code.trim())
        await db.profiles.update(pid, { classAccount: { ...user, origin: SERVER } })
      } finally { setBusy(false) }
    })
  }
  return (
    <Card className="mb-6 max-w-xl">
      <h2 className="text-xl font-bold">{t('Entra al grup')}</h2>
      <p className="mt-1 text-soft">{t('Fes servir el codi personal que t’ha donat l’administració. No cal correu ni contrasenya.')}</p>
      {problem && <Callout tone="warn" className="mt-3">{t(problem)}</Callout>}
      <form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={enter}>
        <Field className="min-w-56 flex-1" label={t('Codi personal')}>{(id) => <Input id={id} type="password" autoComplete="off" spellCheck={false} required value={code} onChange={(e) => setValue(e.target.value)} />}</Field>
        <Button type="submit" variant="primary" disabled={busy || !online}>{busy ? t('Entrant…') : t('Entra')}</Button>
      </form>
      <p className="mt-4 text-sm text-soft">{t('També pots intercanviar paquets sense entrar al grup.')} <Link to="/perfil" search={{ apartat: 'copies' } as never} className="font-semibold text-brand underline underline-offset-3">{t('Comparteix amb fitxers')}</Link></p>
    </Card>
  )
}

type Run = (id: string, fn: () => Promise<unknown>) => void
function Materials({ library, busy, run, onUpdate }: { library: Library; busy: string; run: Run; onUpdate: (m: Material) => void }) {
  const { t } = useTranslation()
  const study = useStudy()
  const [query, setQuery] = useState('')
  const [code, setModule] = useState('')
  const [filter, setFilter] = useState('')
  const list = library.docs.filter((m) => {
    const old = copies(study, m.id)
    const current = old.some((d) => d.group?.revision === m.revision)
    return (!code || m.code === code) && norm(`${m.title} ${m.topic} ${m.author}`).includes(norm(query)) &&
      (filter !== 'meves' || m.owner === library.user.id) && (filter !== 'noves' || !current) && (filter !== 'canvis' || (old.length > 0 && !current))
  })
  if (!library.docs.length) return <Empty icon={Share2} title={t('Encara no hi ha materials')}>{t('Comparteix uns apunts per començar la biblioteca.')}</Empty>
  return (
    <section aria-label={t('Biblioteca compartida')}>
      <div className="mb-4 grid gap-2.5 sm:grid-cols-[1fr_14rem_14rem]">
        <Input type="search" aria-label={t('Cerca per títol, tema o autoria')} placeholder={t('Cerca per títol, tema o autoria')} value={query} onChange={(e) => setQuery(e.target.value)} />
        <Select aria-label={t('Mòdul')} value={code} onChange={(e) => setModule(e.target.value)} options={[['', t('Tots els mòduls')], ...[...new Set(library.docs.map((d) => d.code))].map((c): [string, string] => [c, study.moduleName(c)])]} />
        <Select aria-label={t('Mostra')} value={filter} onChange={(e) => setFilter(e.target.value)} options={[['', t('Tot el grup')], ['meves', t('Les meves')], ['noves', t('Per baixar')], ['canvis', t('Amb versió nova')]]} />
      </div>
      <ul className="grid gap-3 md:grid-cols-2">
        {list.map((m) => {
          const old = copies(study, m.id)
          const current = old.find((d) => d.group?.revision === m.revision)
          const mine = m.owner === library.user.id
          return (
            <li key={m.id}><Card className="flex h-full flex-col gap-2">
              <p className="flex flex-wrap gap-1.5"><Badge>{m.code}</Badge>{current ? <Badge tone="good">{t('Al dispositiu')}</Badge> : old.length > 0 ? <Badge tone="warn">{t('Versió nova')}</Badge> : null}</p>
              <h3 className="font-bold">{m.title}</h3>
              <p className="text-sm text-soft">{m.topic} · {m.author} · {date(m.updated)} · v{m.revision} · {(m.size / 1048576).toFixed(1)} MB</p>
              <div className="mt-auto flex flex-wrap gap-2 pt-2">
                {current ? <Button asChild size="sm" variant="tint"><Link to="/estudi/temari/$id" params={{ id: current.id }}>{t('Obre')}</Link></Button>
                  : <Button size="sm" variant="primary" disabled={!!busy} onClick={() => run(m.id, async () => { await keepMaterial(study, m); toast.success(t('Desat al dispositiu.')) })}><Download />{busy === m.id ? t('Baixant…') : t('Baixa')}</Button>}
                {mine && <Button size="sm" disabled={!!busy} onClick={() => onUpdate(m)}><Upload />{t('Versió nova')}</Button>}
                {(mine || library.user.role === 'admin') && <Button size="sm" variant="ghost" disabled={!!busy} onClick={() => attempt(async () => {
                  if (await confirm({ title: t('Vols retirar «{{title}}» del grup?', { title: m.title }), body: t('Les còpies que ja s’han baixat es conserven.'), action: t('Retira'), danger: true })) run(m.id, () => removeMaterial(getCode(study.pid), m))
                })}><Trash2 />{t('Retira')}</Button>}
              </div>
            </Card></li>
          )
        })}
      </ul>
      {!list.length && <p className="py-8 text-center text-soft">{t('Cap material amb aquests filtres.')}</p>}
    </section>
  )
}

function Preview({ item }: { item: Proposal }) {
  const { t } = useTranslation()
  const study = useStudy()
  if (item.kind === 'date') return <><h3 className="font-bold">{item.content.title}</h3><p className="text-soft">{date(item.content.date)}{item.content.code && ` · ${study.moduleName(item.content.code)}`}</p></>
  if (item.kind === 'issue') return <><h3 className="font-bold">{item.content.title}</h3><p className="whitespace-pre-wrap">{item.content.description}</p><p className="text-sm break-all text-soft">{item.content.url}</p></>
  const c = item.content
  if (item.kind === 'service') { const s = item.content; return <><h3 className="font-bold">{s.title}</h3><p className="flex flex-wrap gap-1.5">{[towns[s.town] || s.town, t(needs[s.needs] || s.needs), t(people[s.people] || s.people), t(access[s.via] || s.via)].map((x) => <Badge key={x} tone="sunken">{x}</Badge>)}</p>{[s.who, s.what, s.how, s.contact].map((x, i) => <p key={i}>{x}</p>)}<p className="text-sm break-all text-soft">{s.sources[0][1]}</p></> }
  const q = c as Extract<Proposal, { kind: 'question' }>['content']
  return <><h3 className="font-bold">{q.ask}</h3><p className="flex flex-wrap gap-1.5"><Badge>{q.code}</Badge><Badge tone="sunken">{q.topic}</Badge><Badge tone="sunken">{t(levelLabel(q.level))}</Badge></p>
    <ol className="list-[upper-alpha] space-y-1 pl-6">{q.opts.map((o) => <li key={o.id} className={o.id === q.key ? 'font-semibold' : ''}>{o.label}{o.id === q.key && <CheckIcon className="ml-1 inline size-4" aria-label={t('Resposta correcta')} />}<span className="block text-sm font-normal text-soft">{o.why}</span></li>)}</ol>
    <blockquote className="border-l-3 border-brand pl-3 text-soft">{q.quote}</blockquote><p className="text-sm text-soft">{q.section} · {q.version}</p></>
}

function Board({ items, me, admin, busy, run }: { items: BoardItem[]; me: string; admin: boolean; busy: boolean; run: Run }) {
  const { t } = useTranslation()
  const study = useStudy()
  const local = useRows('services') || []
  const code = getCode(study.pid)
  if (!items.length) return <Empty icon={CalendarDays} title={t('El tauler és buit')}>{t('Proposa preguntes des del Banc, dates des de l’Agenda i fitxes o esmenes des de Recursos.')}</Empty>
  return (
    <div className="space-y-7">
      {KINDS.map(([kind, label, Icon]) => {
        const list = items.filter((x) => x.kind === kind)
        if (kind === 'date') list.sort((a, b) => (a.content as { date: string }).date.localeCompare((b.content as { date: string }).date))
        return list.length > 0 && (
          <section key={kind}><h2 className="mb-2.5 flex items-center gap-2 text-xl font-bold"><Icon className="size-5" aria-hidden />{t(label)}</h2>
            <ul className="grid gap-3 md:grid-cols-2">{list.map((x) => (
              <li key={x.id}><Card className="flex h-full flex-col gap-2">
                <p className="flex flex-wrap items-center gap-2 text-sm text-soft">{x.status === 'pending' && <Badge tone="warn">{t('En revisió')}</Badge>}{x.author}</p>
                <Preview item={x} />
                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  {x.status === 'pending' && admin && <Button size="sm" variant="primary" disabled={busy} onClick={() => attempt(async () => { if (await confirm({ title: t('Has contrastat el contingut?'), body: t('Es publicarà per a tota la classe.'), action: t('Aprova') })) run(x.id, () => moderate(code, x.id, 'approved')) })}><CheckIcon />{t('Aprova')}</Button>}
                  {x.status === 'approved' && kind !== 'issue' && <Button size="sm" variant="tint" disabled={busy} onClick={() => run(x.id, async () => { toast.success(t(await keepItem(study, local, x))) })}><Clipboard />{kind === 'question' ? t('Afegeix al meu banc') : kind === 'date' ? t('Copia a l’agenda') : t('Copia als meus recursos')}</Button>}
                  {(admin || x.owner === me) && <Button size="sm" variant="ghost" disabled={busy} onClick={() => attempt(async () => { if (await confirm({ title: t('Vols retirar aquesta proposta?'), body: t('Les còpies personals es conserven.'), action: t('Retira'), danger: true })) run(x.id, () => moderate(code, x.id, 'removed')) })}><Trash2 />{t('Retira')}</Button>}
                </div>
              </Card></li>
            ))}</ul></section>
        )
      })}
    </div>
  )
}

function Saved() {
  const { t } = useTranslation()
  const study = useStudy()
  const [note, setNote] = useState('')
  const docs = study.docs.filter((d) => d.group)
  const doc = study.doc(note)
  if (!docs.length) return null
  return (
    <section className="mt-9"><h2 className="mb-2.5 text-xl font-bold">{t('Desats al dispositiu')}</h2>
      <ul className="divide-y divide-line rounded-card border border-line bg-surface px-4">{docs.map((d) => (
        <li key={d.id} className="flex flex-wrap items-center gap-1 py-2"><Link to="/estudi/temari/$id" params={{ id: d.id }} className="flex min-h-11 min-w-52 flex-1 flex-col justify-center"><strong>{d.title}</strong><span className="text-sm text-soft">{d.version} · {d.author}</span></Link>
          <Button size="sm" variant="ghost" onClick={() => setNote(d.id)}><NotebookPen />{t('La meva nota')}</Button>
          <Button size="sm" variant="ghost" onClick={() => attempt(() => downloadOriginal(study.pid, d))}><Download />{t('Original')}</Button></li>
      ))}</ul>
      {doc && <NoteDialog d={doc} onClose={() => setNote('')} />}
    </section>
  )
}

function Share({ docId, target, onClose, onReady }: { docId: string; target: Material | null; onClose: () => void; onReady: (job: UploadJob) => void }) {
  const { t } = useTranslation()
  const study = useStudy()
  const go = useGo()
  const online = useOnline()
  const me = account(study)
  const docs = shareable(study)
  const first = docs.find((d) => d.id === docId) || docs[0]
  const [doc, setDoc] = useState(first)
  const [title, setTitle] = useState(target?.title || first?.title || '')
  const [topic, setTopic] = useState(target?.topic || first?.unit || first?.parts[0].title || '')
  const [code, setModule] = useState(target?.code || first?.code || '')
  const [ok, setOk] = useState(false)
  const upload = <Button variant={doc ? 'secondary' : 'primary'} onClick={() => go('/estudi/importa', { per: 'classe' })}><FileUp />{t('Afegeix un fitxer nou')}</Button>
  const submit = () => attempt(async () => {
    check(me && doc, 'Entra al grup abans de compartir.')
    check(title.trim() && topic.trim() && ok, 'Completa el títol i el tema i confirma el permís.')
    const file = await db.files.get([study.pid, doc.id])
    check(file && file.blob.size <= 10 * 1024 * 1024, 'El màxim de classe és de 10 MiB.')
    const same = await db.queue.where('pid').equals(study.pid).toArray()
    check(!same.some((j) => j.doc === doc.id && j.target === (target?.id || '')), 'Ja hi ha una pujada pendent d’aquest document.')
    const job: UploadJob = { id: uid(), target: target?.id || '', revision: target?.revision || 0, doc: doc.id, owner: me.id, title: title.trim().slice(0, 140), topic: topic.trim().slice(0, 120), code }
    await put('queue', study.pid, job)
    onClose()
    if (online) onReady(job)
    else toast(t('Pujada preparada. Envia-la quan tinguis connexió.'))
  })
  return (
    <Dialog open onClose={onClose} title={target ? t('Versió nova de «{{title}}»', { title: target.title }) : t('Comparteix apunts')}
      footer={<>{upload}{doc && <Button variant="primary" disabled={!ok} onClick={submit}><Share2 />{online ? t('Publica al grup') : t('Prepara la pujada')}</Button>}</>}>
      {!doc ? <p>{t('Primer cal afegir i revisar un document propi amb el fitxer original.')}</p> : <>
        <Field label={t('Document')}>{(id) => <Select id={id} value={doc.id} onChange={(e) => { const d = docs.find((x) => x.id === e.target.value); if (!d) return; setDoc(d); setOk(false); if (!target) { setTitle(d.title); setModule(d.code) } setTopic(d.unit || d.parts[0].title) }} options={docs.map((d): [string, string] => [d.id, `${d.title} · ${d.version}`])} />}</Field>
        <Field label={t('Títol')}>{(id) => <Input id={id} maxLength={140} value={title} onChange={(e) => setTitle(e.target.value)} />}</Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('Mòdul')}>{(id) => <Select id={id} value={code} onChange={(e) => setModule(e.target.value)} options={MODULES.map((m): [string, string] => [m.code, study.moduleName(m.code)])} />}</Field>
          <Field label={t('Tema')}>{(id) => <Input id={id} maxLength={120} value={topic} onChange={(e) => setTopic(e.target.value)} />}</Field>
        </div>
        <Callout tone="warn">{t('El grup veurà el fitxer original sencer, amb comentaris i propietats, i el text revisat. No hi incloguis dades de persones ateses.')}</Callout>
        <Check checked={ok} onChange={(e) => setOk(e.target.checked)} label={t('L’he revisat i tinc permís per compartir-lo.')} />
      </>}
    </Dialog>
  )
}

function Propose({ signed, onClose, onSent }: { signed: boolean; onClose: () => void; onSent: () => void }) {
  const { t } = useTranslation()
  const { pid } = useStudy()
  const online = useOnline()
  const [ok, setOk] = useState(false)
  const [busy, setBusy] = useState(false)
  const item = getProposal()
  if (!item) return null
  if (!signed || !online) return <Dialog open onClose={onClose} title={t('Proposa-la al grup')}><p>{t('Cal haver entrat al grup i tenir connexió. El teu contingut es conserva al perfil.')}</p></Dialog>
  return (
    <Dialog open onClose={onClose} title={t('Envia una proposta')} description={t('L’administració la revisa abans que la vegi la classe. S’hi mostra el teu nom del grup.')}
      footer={<Button variant="primary" disabled={!ok || busy} onClick={() => attempt(async () => { setBusy(true); try { await submitProposal(getCode(pid), item); toast.success(t('Proposta enviada.')); onClose(); onSent() } finally { setBusy(false) } })}><Share2 />{t('Envia a revisió')}</Button>}>
      <div className="space-y-2 rounded-2xl bg-sunken p-4"><Preview item={item} /></div>
      <Check checked={ok} onChange={(e) => setOk(e.target.checked)} label={t('Tinc permís per compartir-ho i no conté dades de persones ateses.')} />
    </Dialog>
  )
}

function Manage({ library, run, onClose }: { library: Library | null; run: Run; onClose: () => void }) {
  const { t } = useTranslation()
  const { pid, profile } = useStudy()
  const [created, setCreated] = useState<{ name: string; code: string } | null>(null)
  const code = getCode(pid)
  const members = library?.members.filter((m) => m.role !== 'admin') || []
  return (
    <Dialog open onClose={onClose} title={t('Accés i membres')} description={`${profile.classAccount?.name} · ${library?.user.role === 'admin' ? t('Administració') : t('Membre')}`}
      footer={<Button variant="ghost" onClick={() => attempt(async () => { if (await confirm({ title: t('Vols sortir del grup?'), body: t('Els materials baixats es conserven. Per tornar-hi necessitaràs el codi.'), action: t('Surt') })) { await leave(pid); onClose() } })}><LogOut />{t('Surt del grup')}</Button>}>
      {library?.user.role === 'admin' && <>
        <Button variant="primary" onClick={() => attempt(async () => { const name = await askText({ title: t('Convida una persona'), body: t('Fes servir un nom que el grup reconegui. Pot ser un àlies.'), input: { label: t('Nom') } }); if (name) run('invite', async () => setCreated(await invite(code, name.slice(0, 60)))) })}>{t('Convida una persona')}</Button>
        {created && <Callout tone="peach"><p>{t('Codi personal de {{name}}. Només es mostra ara: envia-l’hi en privat.', { name: created.name })}</p><p className="my-2 rounded-lg bg-surface px-3 py-2 font-mono text-sm break-all text-ink">{created.code}</p><Button size="sm" onClick={() => copy(created.code)}><Clipboard />{t('Copia el codi')}</Button></Callout>}
        <Disclosure title={`${t('Membres')} · ${members.length}`} open>
          {members.length ? <ul className="divide-y divide-line">{members.map((m) => <li key={m.id} className="flex items-center justify-between gap-2 py-1.5"><span>{m.name}</span><Button size="sm" variant="ghost" aria-label={t('Desactiva l’accés de {{name}}', { name: m.name })} onClick={() => attempt(async () => { if (await confirm({ title: t('Vols desactivar l’accés de {{name}}?', { name: m.name }), body: t('Les còpies que ja ha baixat es conserven al seu dispositiu.'), action: t('Desactiva'), danger: true })) run('revoke', () => revoke(code, m.id)) })}>{t('Desactiva')}</Button></li>)}</ul> : <p className="text-soft">{t('Encara no hi ha membres.')}</p>}
        </Disclosure>
      </>}
    </Dialog>
  )
}

function LinkDialog({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation()
  const [image, setImage] = useState('')
  const url = location.protocol.startsWith('http') ? `${location.origin}${location.pathname}#/estudi/classe` : ''
  useEffect(() => { if (url) void import('qrcode').then((m) => m.toDataURL(url, { margin: 2, width: 480, errorCorrectionLevel: 'M' })).then(setImage) }, [url])
  return (
    <Dialog open onClose={onClose} title={t('Enllaç i QR')} description={t('Obre l’aplicació. No inclou cap codi d’accés: cada persona necessita el seu.')}
      footer={url && <><Button onClick={() => copy(url)}><Clipboard />{t('Copia l’enllaç')}</Button><Button variant="primary" disabled={!image} onClick={() => attempt(async () => download(await (await fetch(image)).blob(), 'IntegraTest-QR.png'))}><Download />{t('Desa el QR')}</Button></>}>
      {url ? <>{image && <img src={image} alt={t('Codi QR amb l’enllaç de l’aplicació')} className="mx-auto size-60 rounded-xl" />}<p className="text-center text-sm break-all text-soft">{url}</p></> : <p>{t('L’enllaç només està disponible a l’edició web.')}</p>}
    </Dialog>
  )
}
