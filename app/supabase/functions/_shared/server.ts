import { createClient } from 'npm:@supabase/supabase-js@2.121.0'

const keys = Deno.env.get('SUPABASE_SECRET_KEYS')
export const admin = createClient(
  Deno.env.get('SUPABASE_URL')!,
  (keys && JSON.parse(keys).default) || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  { auth: { persistSession: false, autoRefreshToken: false } },
)

export class Refusal extends Error {
  constructor(public status: number, message: string) { super(message) }
}
export function need(ok: unknown, status: number, message: string): asserts ok {
  if (!ok) throw new Refusal(status, message)
}

// L’accés va amb un codi en una capçalera, no amb galetes: admetre qualsevol origen no permet suplantar ningú.
export const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type, x-classe, apikey',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
}
export const json = (value: unknown, status = 200) =>
  Response.json(value, { status, headers: { ...CORS, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } })

export async function sha256(data: string | ArrayBuffer) {
  const digest = await crypto.subtle.digest('SHA-256', typeof data === 'string' ? new TextEncoder().encode(data) : data)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export interface Member { id: string; name: string; role: 'admin' | 'member' }
/** Identifica qui fa la petició a partir del codi personal. Només se’n desa l’empremta. */
export async function identify(req: Request): Promise<Member> {
  const code = req.headers.get('x-classe') || ''
  need(/^[A-Za-z0-9_-]{20,128}$/.test(code), 401, 'Entra al grup amb la teva invitació.')
  const credential = await sha256(code)
  const key = Deno.env.get('CLASSE_ADMIN_KEY') || ''
  if (key.length >= 20 && credential === (await sha256(key))) {
    const { data } = await admin.from('member').select('credential').eq('id', 'admin').maybeSingle().throwOnError()
    if (data?.credential !== credential) await admin.from('member').upsert({ id: 'admin', credential, name: 'Administració', role: 'admin', active: true }).throwOnError()
  }
  const { data } = await admin.from('member').select('id,name,role,active').eq('credential', credential).maybeSingle().throwOnError()
  need(data?.active, 401, 'Accés no vàlid o desactivat. Demana una invitació.')
  return { id: data.id, name: data.name, role: data.role }
}

export function serve(handler: (req: Request) => Promise<Response>) {
  Deno.serve(async (req) => {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
    try {
      need(req.method === 'POST', 405, 'Mètode no admès.')
      return await handler(req)
    } catch (e) {
      if (e instanceof Refusal) return json({ error: e.message }, e.status)
      console.error(e)
      return json({ error: 'No s’ha pogut completar l’operació. Torna-ho a provar.' }, 500)
    }
  })
}

export async function readBody(req: Request, limit = 65536) {
  need(req.headers.get('content-type')?.startsWith('application/json'), 415, 'Cal JSON.')
  const chunks: Uint8Array<ArrayBuffer>[] = []
  let total = 0
  for await (const chunk of req.body || []) {
    total += chunk.byteLength
    need(total <= limit, 413, 'El text del document és massa llarg.')
    chunks.push(chunk)
  }
  try {
    const value = JSON.parse(await new Blob(chunks).text())
    if (value && typeof value === 'object') return value
  } catch { /* es rebutja a sota */ }
  throw new Refusal(400, 'Petició incompleta. Torna-ho a provar.')
}
