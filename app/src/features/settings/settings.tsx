import { Link } from '@tanstack/react-router'
import { BookMarked, Check as CheckIcon, Download, FileUp, Monitor, Moon, Package, Pencil, Plus, Smartphone, Sun, Trash2, UserPlus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { toast } from 'sonner'
import { attempt, date, download } from '@/app/lib'
import { isInstalled, persist, useOffline } from '@/app/offline'
import { useParam } from '@/app/param'
import { useRows, useStudy } from '@/app/study'
import { setTheme, useTheme } from '@/app/theme'
import { Badge, Button, Callout, Card, Check, cn, Disclosure, Field, Input, PageHeader, Segmented, Select } from '@/components/ui/core'
import { askText, confirm, Dialog } from '@/components/ui/dialog'
import { createBackup, createShare, findLegacyProfiles, fromLegacy, mergeShare, readPackage, writeSnapshot } from '@/data/backup'
import { db, deleteProfile, newProfile, type Profile, put, type Settings as ProfileSettings } from '@/data/db'
import { MODULES } from '@/domain/content'
import { check, uid } from '@/domain/text'
import { type Lang, setLang } from '@/i18n'

export default function Settings() {
  const { t, i18n } = useTranslation()
  const study = useStudy()
  const { pid, profile } = study
  const theme = useTheme()
  const [section] = useParam('apartat')
  const [sharing, setSharing] = useState(false)
  const backups = useRef<HTMLElement>(null)
  useEffect(() => { if (section === 'copies') backups.current?.scrollIntoView() }, [section])
  const save = (patch: Partial<ProfileSettings>) => attempt(() => db.profiles.update(pid, { settings: { ...profile.settings, ...patch } }))
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader title={t('Perfil i dades')} actions={<Button asChild><Link to="/fonts"><BookMarked />{t('Pla d’estudis i fonts')}</Link></Button>} />
      <Profiles />
      <Card className="space-y-5">
        <h2 className="text-xl font-bold">{t('Aparença')}</h2>
        <div><p className="mb-1.5 text-sm font-semibold">{t('Idioma')}</p><Segmented<Lang> label={t('Idioma')} value={i18n.language as Lang} onChange={setLang} options={[['ca', 'Català'], ['es', 'Castellano']]} />
          {i18n.language === 'es' && <p className="mt-1.5 text-sm text-soft">{t('El temari, les preguntes i les fitxes continuen en català.')}</p>}</div>
        <div><p className="mb-1.5 text-sm font-semibold">{t('Tema')}</p><Segmented label={t('Tema')} value={theme} onChange={setTheme} options={[['light', <span key="l" className="inline-flex items-center gap-2"><Sun className="size-4" aria-hidden />{t('Clar')}</span>], ['dark', <span key="d" className="inline-flex items-center gap-2"><Moon className="size-4" aria-hidden />{t('Fosc')}</span>], ['system', <span key="s" className="inline-flex items-center gap-2"><Monitor className="size-4" aria-hidden />{t('Automàtic')}</span>]]} /></div>
        <Field label={`${t('Mida del text')} · ${profile.settings.size} %`}>{(id) => <input id={id} type="range" min={85} max={160} step={5} className="w-full accent-(--brand)" value={profile.settings.size} onChange={(e) => save({ size: +e.target.value })} />}</Field>
        <fieldset><legend className="text-sm font-semibold">{t('La Cali')}</legend>
          <Check label={t('Mostra la Cali')} checked={!profile.settings.caliHide} onChange={(e) => save({ caliHide: !e.target.checked })} />
          {!profile.settings.caliHide && <><Check label={t('Que em doni consells')} checked={!profile.settings.caliQuiet} onChange={(e) => save({ caliQuiet: !e.target.checked })} /><Check label={t('Amb animacions')} checked={!profile.settings.caliStill} onChange={(e) => save({ caliStill: !e.target.checked })} /></>}
        </fieldset>
      </Card>
      <section ref={backups} className="scroll-mt-20"><Backups onShare={() => setSharing(true)} /></section>
      <Studies save={save} />
      <Install />
      <p className="text-center text-sm text-soft">IntegraTest {__VERSION__} · {t('Diccionari de Softcatalà (GPL).')} <a href="./llicencies.txt" target="_blank" rel="noopener" className="font-semibold text-brand underline underline-offset-3">{t('Llicències')}</a></p>
      {sharing && <ShareDialog onClose={() => setSharing(false)} />}
    </div>
  )
}

function Profiles() {
  const { t } = useTranslation()
  const { pid, switchProfile } = useStudy()
  const profiles = useLiveQuery(() => db.profiles.toArray(), [])
  const create = () => attempt(async () => {
    const name = await askText({ title: t('Perfil nou'), body: t('Cada perfil té els seus resultats i documents.'), input: { label: t('Nom') } })
    if (!name) return
    const p = newProfile(name)
    await db.profiles.add(p)
    switchProfile(p.id)
  })
  const erase = (p: Profile) => attempt(async () => {
    const name = await askText({ title: t('Vols esborrar el perfil «{{title}}»?', { title: p.name }), body: t('Es perdran els seus resultats, documents i apunts. No es pot desfer. Escriu el nom del perfil per confirmar-ho.'), action: t('Esborra el perfil'), danger: true, input: { label: t('Nom del perfil') } })
    if (name === null) return
    check(name === p.name, 'El nom no coincideix. No s’ha esborrat res.')
    const next = profiles?.find((x) => x.id !== p.id)
    if (p.id === pid && next) switchProfile(next.id)
    await deleteProfile(p.id)
    toast.success(t('Perfil esborrat.'))
  })
  return (
    <Card>
      <h2 className="mb-3 text-xl font-bold">{t('Perfils')}</h2>
      <ul className="space-y-2">
        {profiles?.map((p) => {
          const on = p.id === pid
          return (
            <li key={p.id} className={cn('flex items-center gap-1 rounded-2xl border pr-1.5', on ? 'border-brand bg-tint text-on-tint' : 'border-line')}>
              <button type="button" aria-pressed={on} onClick={() => switchProfile(p.id)} className="flex min-h-14 min-w-0 flex-1 items-center gap-3 px-4 text-left"><strong className="truncate">{p.name}</strong>{on && <CheckIcon className="size-5" aria-label={t('Perfil actual')} />}</button>
              <Button size="icon" variant="ghost" aria-label={t('Canvia el nom de «{{title}}»', { title: p.name })} onClick={() => attempt(async () => { const name = await askText({ title: t('Canvia el nom'), input: { label: t('Nom'), value: p.name } }); if (name) await db.profiles.update(p.id, { name }) })}><Pencil /></Button>
              {profiles.length > 1 && <Button size="icon" variant="ghost" aria-label={t('Esborra «{{title}}»', { title: p.name })} onClick={() => erase(p)}><Trash2 /></Button>}
            </li>
          )
        })}
      </ul>
      <Button className="mt-3" onClick={create}><UserPlus />{t('Perfil nou')}</Button>
      <p className="mt-3 text-sm text-soft">{t('Els perfils separen el progrés, però no tenen contrasenya: qui faci servir aquest dispositiu els pot obrir.')}</p>
    </Card>
  )
}

function Backups({ onShare }: { onShare: () => void }) {
  const { t } = useTranslation()
  const study = useStudy()
  const { pid, profile, switchProfile } = study
  const services = useRows('services')
  const input = useRef<HTMLInputElement>(null)
  const [usage, setUsage] = useState('')
  const [safe, setSafe] = useState<boolean>()
  const [legacy, setLegacy] = useState<Awaited<ReturnType<typeof findLegacyProfiles>>>([])
  useEffect(() => {
    navigator.storage?.estimate?.().then((r) => setUsage(`${((r.usage || 0) / 1048576).toFixed(1)} MB`), () => {})
    navigator.storage?.persisted?.().then(setSafe, () => {})
    findLegacyProfiles().then(setLegacy, () => {})
  }, [])
  const restore = (file: File) => attempt(async () => {
    const pack = await readPackage(file)
    if (pack.type === 'backup') {
      const id = await writeSnapshot(pack.snapshot, `${pack.snapshot.profile.name} · ${t('restaurat')}`)
      switchProfile(id)
      toast.success(t('Còpia restaurada en un perfil nou.'))
      return
    }
    const { docs, bank, services: s = [], agenda = [] } = pack.data
    if (!(await confirm({ title: t('Vols afegir aquest paquet?'), body: [t('{{count}} documents', { count: docs.length }), t('{{count}} preguntes per revisar', { count: bank.length }), t('{{count}} recursos', { count: s.length }), t('{{count}} dates', { count: agenda.length })].join(' · '), action: t('Afegeix') }))) return
    const n = await mergeShare(pid, study, services || [], pack.data)
    toast.success(`${t('Paquet afegit.')} ${t('{{count}} documents', { count: n.docs })} · ${t('{{count}} preguntes per revisar', { count: n.questions })}`)
  })
  return (
    <Card className="space-y-4">
      <h2 className="text-xl font-bold">{t('Còpies i intercanvi')}</h2>
      <p>{t('Les dades només són en aquest dispositiu. Si n’esborres el navegador o el canvies, es perden: fes-ne còpies.')}</p>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" onClick={() => attempt(async () => { const { blob, filename } = await createBackup(pid); download(blob, filename); setSafe(await persist()) })}><Download />{t('Fes una còpia completa')}</Button>
        <Button onClick={() => input.current?.click()}><FileUp />{t('Restaura o importa')}</Button>
        <Button onClick={onShare}><Package />{t('Comparteix en un fitxer')}</Button>
      </div>
      <input ref={input} type="file" accept=".zip,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void restore(f) }} />
      <p className="text-sm text-soft">{profile.lastBackup ? t('Última còpia: {{date}}.', { date: date(profile.lastBackup) }) : t('Encara no has fet cap còpia.')} {usage && t('Espai ocupat: {{size}}.', { size: usage })} {t('La còpia inclou documents privats i no està xifrada. Desa-la en un lloc segur.')}</p>
      {safe === false && <Callout tone="warn"><p>{t('El navegador podria esborrar les dades si falta espai.')}</p><Button size="sm" className="mt-2" onClick={async () => { const ok = await persist(); setSafe(ok); if (!ok) toast(t('El navegador no ho ha permès. Instal·la l’aplicació o fes còpies sovint.')) }}>{t('Protegeix les dades')}</Button></Callout>}
      {legacy.length > 0 && (
        <Callout tone="peach">
          <p><strong>{t('Hem trobat dades de la versió anterior')}</strong></p><p>{t('Se’n crea un perfil nou. Les dades antigues no es modifiquen.')}</p>
          <div className="mt-2 flex flex-wrap gap-2">{legacy.map((p, i) => <Button key={i} size="sm" onClick={() => attempt(async () => { switchProfile(await writeSnapshot(await fromLegacy(p.data))); toast.success(t('Perfil importat.')) })}>{t('Importa «{{title}}»', { title: p.name })}</Button>)}</div>
        </Callout>
      )}
    </Card>
  )
}

function Studies({ save }: { save: (p: Partial<ProfileSettings>) => void }) {
  const { t } = useTranslation()
  const study = useStudy()
  const { pid, profile } = study
  const [draft, setDraft] = useState(profile.settings)
  const text = (key: 'centre' | 'year' | 'plan', label: string) => <Field label={label}>{(id) => <Input id={id} value={draft[key]} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} onBlur={() => save({ [key]: draft[key].trim() })} />}</Field>
  const meta = (code: string, patch: { alias?: string; year?: string }) => attempt(() => db.profiles.update(pid, { moduleMeta: { ...profile.moduleMeta, [code]: { ...(profile.moduleMeta[code] || { alias: '', year: '' }), ...patch } } }))
  return (
    <Card className="space-y-4">
      <h2 className="text-xl font-bold">{t('Els meus estudis')}</h2>
      <div className="grid gap-4 sm:grid-cols-2">{text('centre', t('Centre'))}{text('year', t('Curs acadèmic'))}</div>
      {text('plan', t('Pla d’estudis'))}
      <Disclosure title={t('Mòduls: noms i cursos')}>
        <ul className="space-y-4">
          {study.modules.map((m) => {
            const own = !MODULES.some((x) => x.code === m.code)
            return (
              <li key={m.code}>
                <p className="mb-1.5 text-sm font-semibold">{own ? t('Mòdul propi') : m.code} · {m.name}</p>
                <div className="flex gap-2">
                  <Input key={m.alias} aria-label={t('Nom propi per a {{name}}', { name: m.name })} placeholder={t('Un altre nom')} defaultValue={m.alias} onBlur={(e) => { if (e.target.value.trim() !== (m.alias || '')) void meta(m.code, { alias: e.target.value.trim() }) }} />
                  <Select className="w-32 shrink-0" aria-label={t('Curs de {{name}}', { name: m.name })} value={m.year || ''} onChange={(e) => meta(m.code, { year: e.target.value })} options={[['', t('Curs')], ['1r', t('1r')], ['2n', t('2n')], ['Tots dos', t('Tots dos')]]} />
                </div>
              </li>
            )
          })}
        </ul>
        <Button className="mt-4" onClick={() => attempt(async () => {
          const name = await askText({ title: t('Mòdul del centre'), input: { label: t('Nom') } })
          if (!name) return
          const code = `L${uid().slice(0, 6)}`
          await put('modules', pid, { id: code, code, name, hours: 0, work: 0, refs: [], units: [], ra: [] })
        })}><Plus />{t('Afegeix un mòdul')}</Button>
      </Disclosure>
    </Card>
  )
}

function Install() {
  const { t } = useTranslation()
  const { ready, install } = useOffline()
  if (__PORTABLE__) return <Card><h2 className="mb-2 text-xl font-bold">{t('Edició en un sol fitxer')}</h2><p>{t('Funciona sense connexió i es pot copiar a qualsevol ordinador. Cada navegador i cada carpeta poden guardar dades diferents: porta el progrés d’un lloc a l’altre amb una còpia.')}</p></Card>
  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-bold">{t('Instal·la l’aplicació')}</h2><Badge tone={ready ? 'good' : 'warn'}>{ready ? t('Preparada sense connexió') : t('Encara no està preparada sense connexió')}</Badge></div>
      {isInstalled() ? <p>{t('Ja l’has oberta com a aplicació.')}</p> : <>
        {install && <Button variant="primary" onClick={() => install.prompt()}><Smartphone />{t('Instal·la ara')}</Button>}
        <Disclosure title="Android · Chrome"><p>{t('Obre el menú de tres punts i tria «Instal·la» o «Afegeix a la pantalla d’inici».')}</p></Disclosure>
        <Disclosure title="iPhone, iPad · Safari"><p>{t('Toca «Comparteix» i després «Afegeix a la pantalla d’inici».')}</p></Disclosure>
        <Disclosure title={t('Ordinador · Chrome o Edge')}><p>{t('Fes clic a la icona d’instal·lació de la barra d’adreces.')}</p></Disclosure>
        <p className="text-sm text-soft">{t('L’aplicació instal·lada pot tenir un espai de dades propi. Si ja has treballat al navegador, fes una còpia abans.')}</p>
      </>}
    </Card>
  )
}

function ShareDialog({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation()
  const study = useStudy()
  const services = useRows('services') || []
  const agenda = useRows('agenda') || []
  const [on, setOn] = useState<Set<string>>(new Set())
  const toggle = (id: string) => setOn((s) => { const n = new Set(s); if (!n.delete(id)) n.add(id); return n })
  const docs = study.docs.filter((d) => d.public)
  const group = (title: string, items: { id: string; label: string; hint?: string }[]) => items.length > 0 && <fieldset><legend className="font-bold">{title}</legend>{items.map((i) => <Check key={i.id} label={i.label} hint={i.hint} checked={on.has(i.id)} onChange={() => toggle(i.id)} />)}</fieldset>
  return (
    <Dialog open onClose={onClose} title={t('Què vols compartir?')} description={t('Es crea un fitxer que una altra persona pot importar. No inclou resultats, notes ni originals.')}
      footer={<Button variant="primary" disabled={!on.size} onClick={() => attempt(async () => { download(await createShare(study, { docs: [...on], services: services.filter((s) => on.has(s.id)), agenda: agenda.filter((a) => on.has(a.id)) }), 'IntegraTest-paquet.json'); onClose() })}><Download />{t('Crea el fitxer')}</Button>}>
      <Callout>{t('Els apunts propis apareixen aquí quan els marques com a compartibles des del temari. Comprova que no contenen dades personals.')}</Callout>
      {group(t('Els meus recursos'), services.map((s) => ({ id: s.id, label: s.title })))}
      {group(t('Dates de l’agenda'), agenda.map((a) => ({ id: a.id, label: a.title, hint: date(a.date) })))}
      {group(t('Documents i preguntes'), docs.map((d) => ({ id: d.id, label: `${d.title} · ${d.version}`, hint: t('{{count}} preguntes', { count: study.bank.filter((q) => q.doc === d.id && q.public && q.state === 'active').length }) })))}
    </Dialog>
  )
}
