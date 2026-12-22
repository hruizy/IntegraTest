import { useSyncExternalStore } from 'react'

export type Theme = 'system' | 'light' | 'dark'
const KEY = 'integratest3-tema'
const media = matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set<() => void>()
let theme: Theme = 'system'
try { theme = (localStorage.getItem(KEY) as Theme) || 'system' } catch { /* emmagatzematge bloquejat */ }

function apply() {
  const dark = theme === 'dark' || (theme === 'system' && media.matches)
  document.documentElement.classList.toggle('dark', dark)
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#0b0b0c' : '#f8f4ea')
}
media.addEventListener('change', apply)
apply()

export function setTheme(next: Theme) {
  theme = next
  localStorage.setItem(KEY, next)
  apply()
  for (const l of listeners) l()
}
export const useTheme = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => theme)
