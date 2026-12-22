export const uid = (): string => crypto.randomUUID()

export const norm = (x: string) =>
  x.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^\p{L}\d]+/gu, ' ').trim()

/** Error que es pot mostrar a l’usuari. El missatge és la clau de traducció. */
export class UserError extends Error {}

export function check(value: unknown, message = 'Format no vàlid'): asserts value {
  if (!value) throw new UserError(message)
}

export const isText = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0
export const isId = (x: unknown): x is string =>
  typeof x === 'string' && /^[a-zA-Z0-9_-]{1,90}$/.test(x) && !(x in Object.prototype)
export const unique = (a: unknown[]) => new Set(a).size === a.length

export async function sha256(data: string | ArrayBuffer | Uint8Array<ArrayBuffer>) {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  return [...digest].map((x) => x.toString(16).padStart(2, '0')).join('')
}

export function shuffle<T>(list: T[]): T[] {
  const a = list.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Jaccard de paraules normalitzades. */
export function similar(a: string, b: string) {
  const s = new Set(norm(a).split(' '))
  const t = new Set(norm(b).split(' '))
  return [...s].filter((x) => t.has(x)).length / new Set([...s, ...t]).size >= 0.85
}

export const safeLink = (s: string) => {
  try {
    return /^https:\/\/|^mailto:/i.test(s) && ['https:', 'mailto:'].includes(new URL(s).protocol)
  } catch {
    return false
  }
}
export const safeHttps = (s: string) => {
  try {
    const u = new URL(s)
    return u.protocol === 'https:' && !u.username && !u.password
  } catch {
    return false
  }
}
export const RASTER = /^data:image\/(?:jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/
export const fileName = (title: string, ext: string) => `${title.replace(/[\\/:*?"<>|]/g, '-').slice(0, 120)}.${ext}`
export const DAY = 86400000
export const isoDate = (d = new Date()) =>
  [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
