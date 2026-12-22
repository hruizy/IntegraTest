import { Link, Outlet, useRouterState } from '@tanstack/react-router'
import { Moon, Search, Settings, Sun, WifiOff } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, cn } from '@/components/ui/core'
import { Cali } from '@/features/cali/cali'
import { inSection, SECTIONS } from './nav'
import { useStudy } from './study'
import { setTheme, useTheme } from './theme'

const CommandPalette = lazy(() => import('@/features/search/palette'))

export const useOnline = () =>
  useSyncExternalStore((l) => {
    addEventListener('online', l)
    addEventListener('offline', l)
    return () => { removeEventListener('online', l); removeEventListener('offline', l) }
  }, () => navigator.onLine)

export const Logo = () => (
  <span className="flex items-center gap-2 font-display text-xl font-bold tracking-tight">
    <span className="grid h-8 -rotate-3 place-items-center rounded-[0.6rem] bg-logo px-2 font-extrabold text-lime italic" aria-hidden>it</span>
    IntegraTest
  </span>
)
export const Loading = () => {
  const { t } = useTranslation()
  return <div className="grid min-h-60 place-items-center text-soft" role="status">{t('Carregant…')}</div>
}

export function Shell() {
  const { t } = useTranslation()
  const { profile } = useStudy()
  const path = useRouterState({ select: (s) => s.location.pathname })
  const theme = useTheme()
  const online = useOnline()
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)
  const [search, setSearch] = useState(false)
  const section = SECTIONS.find((s) => inSection(path, s.to))
  const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  // Els tests, casos i editors ocupen tota l’atenció: s’amaguen les pestanyes.
  const tab = section?.tabs?.find(([to]) => path === to)
  const focused = path === '/sessio'
  // Als editors del mòbil, les barres deixen l’espai a les eines.
  const editing = /^\/documents\/(nota|dibuix)\//.test(path)

  // biome-ignore lint/correctness/useExhaustiveDependencies: cal repetir-ho a cada canvi de ruta
  useEffect(() => {
    if (first.current) { first.current = false; return }
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [path])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch(true) }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  if (focused) return <main ref={main} tabIndex={-1} className="mx-auto min-h-dvh max-w-3xl px-4 pb-28 sm:px-6"><Outlet /></main>

  return (
    <div className="lg:grid lg:grid-cols-[15rem_1fr] print:block">
      <a href="#contingut" onClick={(e) => { e.preventDefault(); main.current?.focus() }}
        className="fixed top-2 left-2 z-50 -translate-y-20 rounded-xl bg-brand px-4 py-2 font-semibold text-on-brand focus:translate-y-0">{t('Ves al contingut')}</a>

      <aside className="no-print sticky top-0 hidden h-dvh flex-col gap-1 border-r border-line p-4 lg:flex">
        <Link to="/" className="mb-5 rounded-xl px-2 pt-2"><Logo /></Link>
        <button type="button" onClick={() => setSearch(true)} className="mb-3 flex h-11 items-center gap-2.5 rounded-xl border border-line bg-surface px-3 text-sm text-soft hover:border-field">
          <Search className="size-4" aria-hidden /> {t('Cerca')} <kbd className="ml-auto rounded-md bg-sunken px-1.5 py-0.5 font-sans text-xs">Ctrl K</kbd>
        </button>
        <nav aria-label={t('Principal')} className="space-y-1">
          {SECTIONS.map(({ to, label, icon: Icon }) => {
            const on = inSection(path, to)
            return (
              <Link key={to} to={to} aria-current={on ? 'page' : undefined}
                className={cn('flex min-h-11 items-center gap-3 rounded-xl px-3 font-semibold transition-colors', on ? 'bg-tint text-on-tint' : 'text-soft hover:bg-sunken hover:text-ink')}>
                <Icon className="size-5" aria-hidden /> {t(label)}
              </Link>
            )
          })}
        </nav>
        <div className="mt-auto space-y-1">
          <button type="button" onClick={() => setTheme(dark ? 'light' : 'dark')} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 font-medium text-soft hover:bg-sunken hover:text-ink">
            {dark ? <Sun className="size-5" aria-hidden /> : <Moon className="size-5" aria-hidden />} {dark ? t('Mode clar') : t('Mode fosc')}
          </button>
          <Link to="/perfil" className={cn('flex min-h-12 items-center gap-3 rounded-xl px-3 hover:bg-sunken', path === '/perfil' && 'bg-tint text-on-tint')}>
            <Avatar name={profile.name} />
            <span className="min-w-0 flex-1 truncate font-semibold">{profile.name}</span>
            <Settings className="size-4.5 text-soft" aria-hidden />
          </Link>
        </div>
      </aside>

      <div className="min-w-0">
        <header className={cn('no-print sticky top-0 z-30 border-b border-line bg-bg/90 pt-[env(safe-area-inset-top)] backdrop-blur-md lg:hidden', editing && 'hidden')}>
          <div className="flex h-15 items-center gap-1 px-4">
            <Link to="/" className="mr-auto rounded-lg"><Logo /></Link>
            <Button variant="ghost" size="icon" aria-label={t('Cerca')} onClick={() => setSearch(true)}><Search /></Button>
            <Link to="/perfil" aria-label={t('Perfil i dades')} className="grid size-11 place-items-center rounded-xl hover:bg-sunken"><Avatar name={profile.name} /></Link>
          </div>
        </header>
        {section?.tabs && tab && (
          <nav aria-label={t(section.label)} className="no-print no-scrollbar flex gap-1.5 overflow-x-auto px-4 pt-4 sm:px-8 lg:px-10 lg:pt-7">
            {section.tabs.map(([to, label]) => (
              <Link key={to} to={to} aria-current={to === path ? 'page' : undefined}
                ref={(el: HTMLAnchorElement | null) => { if (el && to === path) el.scrollIntoView({ block: 'nearest', inline: 'center' }) }}
                className={cn('flex min-h-10 items-center rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors', to === path ? 'bg-ink text-bg' : 'text-soft hover:bg-sunken hover:text-ink')}>
                {t(label)}
              </Link>
            ))}
          </nav>
        )}
        <main ref={main} id="contingut" tabIndex={-1} className={cn('mx-auto max-w-6xl px-4 pt-5 pb-32 sm:px-8 sm:pt-7 lg:px-10 lg:pb-16 print:p-0', path.startsWith('/documents/dibuix') && 'max-w-none pt-3 pb-3 sm:pt-3 lg:pb-4')}>
          {!online && (
            <p className="no-print mb-4 inline-flex items-center gap-2 rounded-full bg-sunken px-3 py-1.5 text-sm font-medium text-soft" role="status">
              <WifiOff className="size-4" aria-hidden /> {t('Sense connexió. Pots continuar estudiant.')}
            </p>
          )}
          <Suspense fallback={<Loading />}><Outlet /></Suspense>
        </main>
      </div>

      <nav aria-label={t('Principal')} className={cn('no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden', editing && 'hidden')}>
        {SECTIONS.map(({ to, label, icon: Icon }) => {
          const on = inSection(path, to)
          return (
            <Link key={to} to={to} aria-current={on ? 'page' : undefined} className={cn('flex min-h-16 flex-col items-center justify-center gap-0.5 text-[0.7rem] font-semibold', on ? 'text-ink' : 'text-soft')}>
              <span className={cn('grid h-7 w-14 place-items-center rounded-full transition-colors', on && 'bg-tint text-on-tint')}><Icon className="size-5" aria-hidden /></span>
              {t(label)}
            </Link>
          )
        })}
      </nav>
      <Cali path={path} />
      {search && <Suspense><CommandPalette onClose={() => setSearch(false)} /></Suspense>}
    </div>
  )
}

const Avatar = ({ name }: { name: string }) => (
  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-peach text-sm font-bold text-on-peach uppercase" aria-hidden>{[...name][0]}</span>
)
