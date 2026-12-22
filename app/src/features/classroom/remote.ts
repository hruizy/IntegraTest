import type { ClassAccount, UploadJob } from '@/data/db'
import { check, UserError } from '@/domain/text'
import type { Doc, Part } from '@/domain/types'
import type { Proposal } from './proposal'

/**
 * El grup en línia està bloquejat fins a una decisió futura: sense VITE_GRUP_EN_LINIA=1
 * no es mostra cap funció que necessiti la base de dades ni es fa cap petició.
 */
export const SERVER = (import.meta.env.VITE_GRUP_EN_LINIA === '1' ? import.meta.env.VITE_SUPABASE_URL || '' : '').replace(/\/+$/, '')
const publicKey = import.meta.env.VITE_SUPABASE_KEY
export const remoteReady = !!SERVER

export interface Material { id: string; owner: string; title: string; code: string; topic: string; author: string; revision: number; updated: number; sha: string; size: number; op: string }
export type Member = Omit<ClassAccount, 'origin'>
export interface Library { user: Member; docs: Material[]; members: Member[] }
export type BoardItem = Proposal & { id: string; owner: string; author: string; status: 'pending' | 'approved'; updated: number }

// El codi no forma part del perfil: així no surt mai en una còpia.
const slot = (pid: string) => `integratest3.classe.${pid}`
export const getCode = (pid: string) => localStorage.getItem(slot(pid)) || ''
export const setCode = (pid: string, code: string) => (code ? localStorage.setItem(slot(pid), code) : localStorage.removeItem(slot(pid)))

export class AccessError extends UserError {}
const OFFLINE = 'Sense accés al grup. Els documents desats continuen disponibles.'
const send = (url: string, init: RequestInit, time = 60000) =>
  fetch(SERVER + url, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', ...init, headers: { ...(publicKey ? { apikey: publicKey } : {}), ...init.headers }, signal: AbortSignal.timeout(time) })
    .catch(() => { throw new UserError(OFFLINE) })

async function call(fn: string, code: string, data: unknown = {}, time?: number) {
  const res = await send(`/functions/v1/${fn}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-classe': code }, body: JSON.stringify(data) }, time)
  if (res.ok) return res
  const { error } = await res.json().catch(() => ({}))
  if (res.status === 401) throw new AccessError(error || 'Accés no vàlid o desactivat. Demana una invitació.')
  throw new UserError(typeof error === 'string' ? error : OFFLINE)
}
const api = async <T>(code: string, action: string, data?: unknown): Promise<T> => (await call(`classe/${action}`, code, data)).json()

export const fetchLibrary = (code: string) => api<Library>(code, 'list')
export const fetchBoard = async (code: string) => (await api<{ items: BoardItem[] }>(code, 'board')).items
export const invite = (code: string, name: string) => api<{ code: string; name: string }>(code, 'invite', { name })
export const revoke = (code: string, id: string) => api(code, 'revoke', { id })
export const submitProposal = (code: string, p: Proposal) => api(code, 'submit', { kind: p.kind, content: p.content })
export const moderate = (code: string, id: string, action: 'approved' | 'removed') => api(code, 'moderate', { id, action })
export const removeMaterial = (code: string, m: Material) => api(code, 'remove', { id: m.id, revision: m.revision })
export const fetchManual = async (code: string, manual: string) => (await call('manual', code, { code: manual }, 180000)).blob()

export async function upload(code: string, job: UploadJob, doc: Doc, blob: Blob): Promise<Material> {
  const meta = { op: job.id, id: job.target, revision: job.revision, sha: doc.hash, size: blob.size }
  const first = await api<{ done?: Material; upload?: string }>(code, 'prepare', meta)
  if (first.done) return first.done
  check(first.upload?.startsWith('/object/upload/sign/'), OFFLINE)
  const res = await send(`/storage/v1${first.upload}`, { method: 'PUT', headers: { 'Content-Type': 'application/octet-stream', 'x-upsert': 'true' }, body: blob }, 300000)
  check(res.ok, 'No s’ha pogut pujar l’original. Torna-ho a provar.')
  return api(code, 'publish', { ...meta, title: job.title, topic: job.topic, code: job.code, filename: doc.filename, parts: doc.parts.map(({ title, body, origin }) => ({ title, body, origin })) })
}

export async function downloadMaterial(code: string, m: Material): Promise<{ file: File; parts: Omit<Part, 'id'>[] }> {
  const info = await api<{ file: string; filename: string; parts: Omit<Part, 'id'>[] }>(code, 'download', { id: m.id, revision: m.revision })
  check(info.file?.startsWith('/object/sign/') && Array.isArray(info.parts) && info.parts.length, OFFLINE)
  const res = await send(`/storage/v1${info.file}`, {}, 300000)
  check(res.ok, 'No s’ha pogut baixar aquesta versió. Actualitza i torna-ho a provar.')
  return { file: new File([await res.blob()], info.filename), parts: info.parts }
}
