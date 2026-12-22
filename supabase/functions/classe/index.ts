// Grup classe: biblioteca, invitacions i tauler. Porta les regles de class-api.mjs de la versió 2.
import { boardData, cleanParts, field } from '../_shared/content.ts'
import { admin, identify, json, type Member, need, readBody, Refusal, serve, sha256 } from '../_shared/server.ts'

const MAX = 10 * 1024 * 1024
const INFO = 'id,owner,title,code,topic,author,revision,updated,sha,size,op'
const files = admin.storage.from('classe')
const materials = () => admin.from('material')
const isAdmin = (u: Member) => u.role === 'admin'
const duplicate = (e: { code?: string } | null) => e?.code === '23505'
/** El navegador hi afegeix l’adreça del projecte; dins la funció pot ser una adreça interna. */
const relative = (url: string) => { const u = new URL(url); return u.pathname.replace(/^\/storage\/v1/, '') + u.search }

async function list(user: Member) {
  const { data: docs } = await materials().select(INFO).eq('removed', false).order('updated', { ascending: false }).throwOnError()
  const members = isAdmin(user) ? (await admin.from('member').select('id,name,role').eq('active', true).order('name').throwOnError()).data : []
  return { user, docs, members }
}

// deno-lint-ignore no-explicit-any
// biome-ignore lint/suspicious/noExplicitAny: cada camp es valida abans de fer-lo servir
type Body = any
async function target(user: Member, data: Body) {
  if (!data.id) { need(data.revision === 0, 409, 'Versió antiga. Actualitza la biblioteca abans de publicar.'); return null }
  const { data: current } = await materials().select('id,owner,revision,object_key').eq('id', field(data.id)).eq('removed', false).maybeSingle().throwOnError()
  need(current, 409, 'Aquest document ja no està disponible.')
  need(current.owner === user.id, 403, 'Només l’autor pot modificar aquesta aportació.')
  need(current.revision === data.revision, 409, 'Versió antiga. Actualitza la biblioteca abans de publicar.')
  return current
}
const published = async (user: Member, op: string) => (await materials().select(INFO).eq('op', op).eq('owner', user.id).eq('removed', false).maybeSingle().throwOnError()).data

/** 1r pas: comprova els permisos i dona una adreça temporal per pujar l’original. */
async function prepare(user: Member, data: Body) {
  const op = field(data.op)
  const done = await published(user, op)
  if (done) return { done }
  need(Number.isInteger(data.size) && data.size > 0 && data.size <= MAX, 413, 'El màxim de classe és de 10 MiB.')
  need(/^[a-f0-9]{64}$/.test(data.sha), 400, 'La còpia no coincideix amb l’original.')
  const current = await target(user, data)
  const { data: same } = await materials().select('id').eq('sha', data.sha).eq('removed', false).maybeSingle().throwOnError()
  need(!same || same.id === current?.id, 409, 'Aquest document ja és a la classe.')

  const old = (await admin.from('upload').select('op,object_key').lt('created', new Date(Date.now() - 864e5).toISOString()).limit(50).throwOnError()).data || []
  if (old.length) {
    await files.remove(old.map((x) => x.object_key))
    await admin.from('upload').delete().in('op', old.map((x) => x.op)).throwOnError()
  }
  await admin.from('upload').upsert({ op, owner: user.id, object_key: crypto.randomUUID() }, { onConflict: 'op', ignoreDuplicates: true }).throwOnError()
  const { data: job } = await admin.from('upload').select('object_key').eq('op', op).eq('owner', user.id).maybeSingle().throwOnError()
  need(job, 409, 'Aquesta pujada no és teva.')
  const { data: signed, error } = await files.createSignedUploadUrl(job.object_key, { upsert: true })
  if (error) throw error
  return { upload: relative(signed.signedUrl) }
}

/** 2n pas: verifica els bytes rebuts i publica la versió. */
async function publish(user: Member, data: Body) {
  const op = field(data.op)
  const done = await published(user, op)
  if (done) return done
  const { data: job } = await admin.from('upload').select('object_key').eq('op', op).eq('owner', user.id).maybeSingle().throwOnError()
  need(job, 409, 'Pujada incompleta. Torna-ho a provar.')
  const code = field(data.code, 20)
  need(/^[A-Za-z0-9_-]+$/.test(code), 400, 'Mòdul no vàlid.')
  const filename = field(data.filename, 240)
  need(/\.(pdf|docx|pptx|txt|md|markdown|png|jpe?g|webp)$/i.test(filename), 400, 'Format no admès.')
  const values = { title: field(data.title, 140), topic: field(data.topic, 120), code, filename, parts: cleanParts(data.parts) }
  const current = await target(user, data)

  const { data: blob } = await files.download(job.object_key)
  need(blob, 409, 'Pujada incompleta. Torna-ho a provar.')
  const bytes = await blob.arrayBuffer()
  need(bytes.byteLength <= MAX, 413, 'El màxim de classe és de 10 MiB.')
  need((await sha256(bytes)) === data.sha, 400, 'La còpia no coincideix amb l’original.')

  const row = { ...values, author: user.name, revision: (current?.revision || 0) + 1, updated: Date.now(), sha: data.sha, size: bytes.byteLength, object_key: job.object_key, op }
  const { data: saved, error } = current
    ? await materials().update(row).eq('id', current.id).eq('revision', current.revision).eq('removed', false).select(INFO).maybeSingle()
    : await materials().insert({ ...row, id: crypto.randomUUID(), owner: user.id }).select(INFO).single()
  if (duplicate(error)) {
    // Dues peticions iguals alhora: la segona rep el resultat de la primera.
    const twin = await published(user, op)
    if (twin) return twin
    throw new Refusal(409, 'Aquest document ja és a la classe.')
  }
  if (error) throw error
  need(saved, 409, 'La versió ha canviat. Actualitza la biblioteca.')
  await admin.from('upload').delete().eq('op', op).throwOnError()
  if (current) await files.remove([current.object_key])
  return saved
}

const actions: Record<string, (user: Member, data: Body) => Promise<unknown>> = {
  list, prepare, publish,
  async download(_user, data) {
    const { data: doc } = await materials().select(`${INFO},filename,parts,object_key`).eq('id', field(data.id)).eq('removed', false).maybeSingle().throwOnError()
    need(doc, 404, 'Material retirat. Actualitza la llista.')
    need(doc.revision === data.revision, 409, 'Hi ha una versió més recent. Actualitza la llista.')
    const { object_key, ...rest } = doc
    const { data: signed, error } = await files.createSignedUrl(object_key, 300)
    if (error) throw error
    return { ...rest, file: relative(signed.signedUrl) }
  },
  async remove(user, data) {
    const { data: doc } = await materials().select('id,owner,object_key').eq('id', field(data.id)).eq('removed', false).maybeSingle().throwOnError()
    need(doc, 404, 'Material retirat. Actualitza la llista.')
    need(doc.owner === user.id || isAdmin(user), 403, 'Només l’autor o l’administració poden retirar-la.')
    const { data: gone } = await materials().update({ removed: true, parts: [] }).eq('id', doc.id).eq('revision', data.revision).eq('removed', false).select('id').throwOnError()
    need(gone?.length, 409, 'La versió ha canviat. Actualitza la biblioteca.')
    await files.remove([doc.object_key])
    return { ok: true }
  },
  async invite(user, data) {
    need(isAdmin(user), 403, 'Només per a administració.')
    const name = field(data.name, 60)
    const code = crypto.randomUUID().replaceAll('-', '')
    await admin.from('member').insert({ id: crypto.randomUUID(), credential: await sha256(code), name, role: 'member' }).throwOnError()
    return { code, name }
  },
  async revoke(user, data) {
    need(isAdmin(user), 403, 'Només per a administració.')
    await admin.from('member').update({ active: false }).eq('id', field(data.id)).eq('role', 'member').throwOnError()
    return { ok: true }
  },
  async board(user) {
    const { data } = await admin.from('contribution').select('id,owner,author,kind,content,status,updated').neq('status', 'removed').order('updated', { ascending: false }).throwOnError()
    return { items: (data || []).filter((x) => x.status === 'approved' || x.owner === user.id || isAdmin(user)) }
  },
  async submit(user, data) {
    const id = crypto.randomUUID()
    const { error } = await admin.from('contribution').insert({ id, owner: user.id, author: user.name, kind: data.kind, content: boardData(data.kind, data.content), updated: Date.now() })
    need(!duplicate(error), 409, 'Ja hi ha una proposta igual.')
    if (error) throw error
    return { id }
  },
  async moderate(user, data) {
    const { id, action } = data
    need(action === 'removed' || (isAdmin(user) && action === 'approved'), 403, 'Només per a administració.')
    let query = admin.from('contribution').update({ status: action, updated: Date.now() }).eq('id', field(id)).neq('status', 'removed')
    if (!isAdmin(user)) query = query.eq('owner', user.id)
    if (action === 'approved') query = query.eq('status', 'pending')
    const { data: changed } = await query.select('id').throwOnError()
    need(changed?.length, 409, 'No tens permís o la proposta ja ha canviat. Actualitza el tauler.')
    return { ok: true }
  },
}

serve(async (req) => {
  const name = new URL(req.url).pathname.split('/').pop() || ''
  const action = Object.hasOwn(actions, name) ? actions[name] : null
  need(action, 404, 'Operació desconeguda.')
  const user = await identify(req)
  return json(await action(user, await readBody(req, name === 'publish' ? 4 * 1024 * 1024 : 65536)))
})
