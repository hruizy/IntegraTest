import { useSyncExternalStore } from 'react'

// Selecció temporal de fitxes. No es desa al perfil ni a la URL.
let picked: string[] = []
const listeners = new Set<() => void>()
const emit = (next: string[]) => { picked = next; for (const l of listeners) l() }
export const usePicked = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => picked)
export const togglePick = (id: string) => emit(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id])
export const clearPicked = () => emit([])
