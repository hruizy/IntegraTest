import { RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { useTranslation } from 'react-i18next'
import { Toaster } from 'sonner'
import './index.css'
import './i18n'
import { startOffline } from './app/offline'
import { router } from './app/router'
import { Logo } from './app/shell'
import { StudyProvider } from './app/study'
import { useTheme } from './app/theme'
import { AskHost } from './components/ui/dialog'

function Splash({ error }: { error?: unknown }) {
  const { t } = useTranslation()
  return (
    <div className="grid min-h-dvh place-items-center p-6">
      <div className="max-w-md text-center">
        <div className="flex justify-center"><Logo /></div>
        {error ? (
          <p role="alert" className="mt-4">{t('No s’ha pogut obrir l’emmagatzematge local. Utilitza un navegador actual, fora del mode privat, i activa les dades del lloc.')}</p>
        ) : null}
      </div>
    </div>
  )
}
function App() {
  const theme = useTheme()
  return (
    <>
      <StudyProvider fallback={(error) => <Splash error={error} />}><RouterProvider router={router} /></StudyProvider>
      <AskHost />
      <Toaster theme={theme} position="top-center" toastOptions={{ classNames: { toast: '!rounded-2xl !border-line !bg-surface !text-ink !font-sans !text-[0.95rem]' } }} />
    </>
  )
}
startOffline()
createRoot(document.getElementById('root') as HTMLElement).render(<StrictMode><App /></StrictMode>)
