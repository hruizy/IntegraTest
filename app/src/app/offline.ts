import { useSyncExternalStore } from 'react'
import { toast } from 'sonner'
import i18n from '@/i18n'

interface InstallEvent extends Event { prompt: () => Promise<void> }
interface OfflineState { ready: boolean; install: InstallEvent | null }
let state: OfflineState = { ready: __PORTABLE__, install: null }
const listeners = new Set<() => void>()
const set = (next: Partial<OfflineState>) => { state = { ...state, ...next }; for (const l of listeners) l() }

export const useOffline = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => state)
export const isInstalled = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true

export function startOffline() {
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); set({ install: e as InstallEvent }) })
  addEventListener('appinstalled', () => set({ install: null }))
  if (__PORTABLE__ || import.meta.env.DEV) return
  void import('virtual:pwa-register').then(({ registerSW }) => {
    const update = registerSW({
      immediate: true,
      onRegisteredSW: () => { void navigator.serviceWorker.ready.then(() => set({ ready: true })) },
      // Es demana permís per no recarregar enmig d’un test o d’un document.
      onNeedRefresh: () =>
        toast(i18n.t('Hi ha una versió nova d’IntegraTest.'), { duration: Number.POSITIVE_INFINITY, action: { label: i18n.t('Actualitza'), onClick: () => void update(true) } }),
    })
  })
}
/** Demana que el navegador no esborri les dades si falta espai. */
export const persist = async () => (await navigator.storage?.persisted?.()) || (await navigator.storage?.persist?.()) || false
