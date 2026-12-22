import { Link } from '@tanstack/react-router'
import { ArrowRight, BookOpen, CalendarDays, Compass, FilePen, HeartHandshake, type LucideIcon, Play, RotateCcw, Shapes, SpellCheck, Upload, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { isInstalled, useOffline } from '@/app/offline'
import { useGo } from '@/app/param'
import { useHistory, useRows, useStudy } from '@/app/study'
import { Button, Card, Meter } from '@/components/ui/core'
import { DAY, isoDate } from '@/domain/text'
import { caliArt } from '../cali/cali'
import { DateTile, useAgenda } from '../coach/coach'
import { remoteReady } from '../classroom/remote'
import { quickPlan, reviewPlan, useStart } from '../quiz/actions'
import { setPlan } from '../quiz/plan-store'
import { dueCount } from '../quiz/results'

export function Home() {
  const { t } = useTranslation()
  const study = useStudy()
  const start = useStart()
  const go = useGo()
  const sessions = useHistory()
  const cards = useRows('cards')
  const agenda = useAgenda()
  const offline = useOffline()
  if (!sessions || !cards || !agenda) return null
  const { active, history } = sessions
  const due = dueCount(study.repeat)
  const pending = cards.filter((c) => c.due <= Date.now()).length
  const next = agenda.filter((a) => a.date >= isoDate()).slice(0, 3)
  const last = history[0]
  const backupOld = history.length > 2 && Date.now() - (study.profile.lastBackup || study.profile.created) > 30 * DAY
  const links: [string, string, string, LucideIcon][] = [
    ['/estudi/temari', t('Temari'), t('Guies de repàs i apunts'), BookOpen], ['/practica/casos', t('Casos pràctics'), t('De l’entrevista al pla'), HeartHandshake],
    ['/recursos/directori', t('Recursos socials'), t('Serveis per municipi i necessitat'), Compass], ['/estudi/classe', t('Grup classe'), remoteReady ? t('Materials i calendari comú') : t('Intercanvia apunts amb fitxers'), Users],
  ]
  const small: [string, string, LucideIcon][] = [
    ['/estudi/importa', t('Afegeix apunts'), Upload], ['/documents/fitxers', t('Documents i dibuixos'), FilePen], ['/documents/corrector', t('Corregeix un text'), SpellCheck], ['/practica/plantilles', t('Plantilles'), Shapes],
  ]
  return (
    <>
      <section className="relative overflow-hidden rounded-[1.75rem] bg-hero p-6 text-white sm:p-9">
        <div className="relative z-10 max-w-xl">
          <h1 className="text-3xl font-bold sm:text-[2.6rem]">{active ? t('Continuem on ho vas deixar?') : t('Què vols practicar avui?')}</h1>
          {active ? (
            <div className="mt-4 max-w-sm">
              <p className="mb-2 text-white/85">{t(active.plan.name)} · {t('pregunta {{n}} de {{total}}', { n: active.at + 1, total: active.qs.length })}</p>
              <Meter className="bg-white/20 [&>div]:bg-lime" value={active.at + 1} max={active.qs.length} label={t('Progrés')} />
            </div>
          ) : <p className="mt-3 text-white/85">{t('Deu preguntes per escalfar, o un test fet a mida amb els teus apunts.')}</p>}
          <div className="mt-6 flex flex-wrap gap-2.5">
            {active ? <Button size="lg" variant="lime" onClick={() => go('/sessio')}><Play />{t('Reprèn la sessió')}</Button>
              : <Button size="lg" variant="lime" onClick={() => start(quickPlan(), 'practice')}><Play />{t('Pràctica ràpida')}</Button>}
            <Button size="lg" variant="hero" asChild><Link to="/estudi/test">{t('Crea un test')}</Link></Button>
          </div>
        </div>
        <div aria-hidden className="absolute -right-16 -bottom-28 size-80 rounded-full bg-hero-2 max-sm:hidden" />
        {!study.profile.settings.caliHide && <img src={caliArt} alt="" className="absolute right-8 bottom-0 hidden h-40 md:block" />}
      </section>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <h2 className="mb-1 flex items-center gap-2 text-xl font-bold"><RotateCcw className="size-5 text-brand" aria-hidden />{t('Repàs d’avui')}</h2>
          {due + pending > 0 ? (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <p className="min-w-44 flex-1">{[due && t('{{count}} preguntes', { count: due }), pending && t('{{count}} targetes', { count: pending })].filter(Boolean).join(' · ')}</p>
              {due > 0 ? <Button variant="primary" onClick={() => start(reviewPlan('due'), 'practice')}>{t('Repassa ara')}</Button> : <Button variant="primary" asChild><Link to="/estudi/repas">{t('Repassa ara')}</Link></Button>}
            </div>
          ) : <p className="text-soft">{history.length ? t('No tens res pendent. Els errors tornaran sols quan toqui.') : t('Quan facis el primer test, aquí trobaràs el que convé repassar.')}</p>}
          {last?.result && (
            <Link to="/estudi/resultats/$id" params={{ id: last.id }} className="mt-4 flex items-center gap-3 rounded-2xl bg-sunken px-4 py-3 hover:brightness-97">
              <span className="font-display text-2xl font-bold tabular-nums">{last.result.grade}</span><span className="min-w-0 flex-1 truncate text-sm">{t('Últim resultat')} · {t(last.plan.name)}</span><ArrowRight className="size-4 text-soft" aria-hidden />
            </Link>
          )}
        </Card>
        <Card>
          <h2 className="mb-2 flex items-center gap-2 text-xl font-bold"><CalendarDays className="size-5 text-brand" aria-hidden />{t('Agenda')}</h2>
          {next.length ? <ul className="space-y-2.5">{next.map((a) => (
            <li key={a.id} className="flex items-center gap-3"><DateTile iso={a.date} />{a.plan ? <button type="button" className="text-left font-semibold underline-offset-4 hover:underline" onClick={() => { if (a.plan) setPlan(a.plan); go('/estudi/test') }}>{a.title}</button> : <span className="font-semibold">{a.title}</span>}</li>
          ))}</ul> : <p className="text-soft">{t('Cap examen ni lliurament a la vista.')}</p>}
          <Button asChild size="sm" variant="ghost" className="mt-2 -ml-3"><Link to="/estudi/repas">{t('Obre l’agenda')}</Link></Button>
        </Card>
      </div>

      <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {links.map(([to, title, text, Icon]) => (
          <li key={to}><Link to={to} className="flex h-full items-center gap-4 rounded-card border border-line bg-surface p-4 transition-colors hover:border-field">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-tint text-on-tint"><Icon className="size-6" aria-hidden /></span><span><strong className="block font-display text-lg leading-tight">{title}</strong><span className="text-sm text-soft">{text}</span></span>
          </Link></li>
        ))}
      </ul>
      <ul className="mt-3 flex flex-wrap gap-2">
        {small.map(([to, title, Icon]) => <li key={to}><Button asChild size="sm" variant="secondary" className="min-h-11"><Link to={to}><Icon />{title}</Link></Button></li>)}
      </ul>

      {(backupOld || (!__PORTABLE__ && !isInstalled() && offline.install)) && (
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-card bg-peach px-5 py-4 text-on-peach">
          <p className="min-w-56 flex-1 font-medium">{backupOld ? t('Fa més d’un mes que no fas cap còpia. Les dades només són en aquest dispositiu.') : t('Instal·la IntegraTest per obrir-la com una aplicació, també sense connexió.')}</p>
          {backupOld ? <Button asChild><Link to="/perfil" search={{ apartat: 'copies' } as never}>{t('Fes una còpia')}</Link></Button> : <Button onClick={() => offline.install?.prompt()}>{t('Instal·la')}</Button>}
        </div>
      )}
    </>
  )
}
