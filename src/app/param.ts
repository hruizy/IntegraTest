import { useRouter, useRouterState } from '@tanstack/react-router'

/** Paràmetre de la URL per a filtres no sensibles. Es conserva en tornar enrere. */
export function useParam(name: string): [string, (value: string) => void] {
  const router = useRouter()
  const value = useRouterState({ select: (s) => (s.location.search as Record<string, unknown>)[name] })
  const set = (next: string) => {
    const search = { ...(router.state.location.search as Record<string, unknown>) }
    if (next) search[name] = next
    else delete search[name]
    void router.navigate({ to: router.state.location.pathname, search, replace: true } as never)
  }
  return [value === undefined ? '' : String(value), set]
}
/** Navegació amb rutes construïdes en temps d’execució. */
export function useGo() {
  const router = useRouter()
  return (to: string, search?: Record<string, string>) => void router.navigate({ to, search } as never)
}
