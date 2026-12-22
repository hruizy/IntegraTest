import { useCallback, useEffect, useRef, useState } from 'react'
import { attempt } from './lib'

export type SaveState = 'saved' | 'saving' | 'error'

/** Desa l’últim valor al cap d’un moment, en amagar la pàgina i en sortir. */
export function useAutosave<T>(save: (value: T) => Promise<unknown>, delay = 400) {
  const [state, setState] = useState<SaveState>('saved')
  const pending = useRef<{ value: T } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const latest = useRef(save)
  latest.current = save
  const flush = useCallback(async () => {
    clearTimeout(timer.current)
    const next = pending.current
    if (!next) return
    pending.current = null
    try {
      await latest.current(next.value)
      if (!pending.current) setState('saved')
    } catch (e) {
      pending.current ??= next
      setState('error')
      throw e
    }
  }, [])
  const change = useCallback((value: T) => {
    pending.current = { value }
    setState('saving')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => { void attempt(flush) }, delay)
  }, [flush, delay])
  useEffect(() => {
    const quiet = () => { void flush().catch(() => {}) }
    const hidden = () => { if (document.hidden) quiet() }
    addEventListener('pagehide', quiet)
    document.addEventListener('visibilitychange', hidden)
    return () => { removeEventListener('pagehide', quiet); document.removeEventListener('visibilitychange', hidden); quiet() }
  }, [flush])
  return { state, change, flush }
}
