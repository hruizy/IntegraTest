import { createHashHistory, createRootRoute, createRoute, createRouter, Link, redirect } from '@tanstack/react-router'
import { lazy } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Empty } from '@/components/ui/core'
import { Home } from '@/features/home/home'
import { Shell } from './shell'

function NotFound() {
  const { t } = useTranslation()
  return <Empty title={t('No hem trobat aquesta pàgina')} action={<Button asChild variant="primary"><Link to="/">{t('Torna a l’inici')}</Link></Button>} />
}
const root = createRootRoute({ component: Shell, notFoundComponent: NotFound })
const page = <P extends string>(path: P, component: React.FunctionComponent | React.LazyExoticComponent<React.ComponentType>) => createRoute({ getParentRoute: () => root, path, component })
const go = <P extends string>(path: P, to: string) =>
  createRoute({ getParentRoute: () => root, path, beforeLoad: () => { throw redirect({ to: to as '/', replace: true }) } })

const Library = lazy(() => import('@/features/library/library'))
const Reader = lazy(() => import('@/features/library/reader'))
const Import = lazy(() => import('@/features/library/import'))
const Builder = lazy(() => import('@/features/quiz/builder'))
const Player = lazy(() => import('@/features/quiz/player'))
const Results = lazy(() => import('@/features/quiz/results'))
const ResultPage = lazy(() => import('@/features/quiz/result'))
const Bank = lazy(() => import('@/features/quiz/bank'))
const Coach = lazy(() => import('@/features/coach/coach'))
const Cards = lazy(() => import('@/features/coach/cards'))
const Classroom = lazy(() => import('@/features/classroom/classroom'))
const Cases = lazy(() => import('@/features/cases/cases'))
const CasePage = lazy(() => import('@/features/cases/case'))
const Templates = lazy(() => import('@/features/cases/templates'))
const Directory = lazy(() => import('@/features/resources/directory'))
const Orient = lazy(() => import('@/features/resources/orient'))
const MapPage = lazy(() => import('@/features/resources/map'))
const Validity = lazy(() => import('@/features/resources/validity'))
const Files = lazy(() => import('@/features/documents/files'))
const NotePage = lazy(() => import('@/features/documents/note'))
const DrawingPage = lazy(() => import('@/features/documents/drawing'))
const Spelling = lazy(() => import('@/features/documents/spelling'))
const Settings = lazy(() => import('@/features/settings/settings'))
const Sources = lazy(() => import('@/features/settings/sources'))

const routes = root.addChildren([
  page('/', Home),
  go('/estudi', '/estudi/temari'), page('/estudi/temari', Library), page('/estudi/temari/$id', Reader), page('/estudi/importa', Import),
  page('/estudi/test', Builder), page('/sessio', Player), page('/estudi/resultats', Results), page('/estudi/resultats/$id', ResultPage),
  page('/estudi/banc', Bank), page('/estudi/repas', Coach), page('/estudi/repas/targetes', Cards), page('/estudi/classe', Classroom),
  go('/practica', '/practica/casos'), page('/practica/casos', Cases), page('/practica/casos/$id', CasePage), page('/practica/plantilles', Templates),
  go('/recursos', '/recursos/directori'), page('/recursos/directori', Directory), page('/recursos/orienta', Orient), page('/recursos/mapa', MapPage),
  page('/recursos/vigencia', Validity),
  go('/documents', '/documents/fitxers'), page('/documents/fitxers', Files), page('/documents/nota/$id', NotePage),
  page('/documents/dibuix/$id', DrawingPage), page('/documents/corrector', Spelling),
  page('/perfil', Settings), page('/fonts', Sources),
])
export const router = createRouter({ routeTree: routes, history: createHashHistory(), defaultPreload: false })
declare module '@tanstack/react-router' {
  interface Register { router: typeof router }
}
