// Proves de la funció «classe» contra un Supabase local. No s’han d’executar mai contra el projecte real.
import { createHash, randomUUID } from 'node:crypto'
import fs from 'node:fs'
import { expect, test } from '@playwright/test'

const URL_ = 'http://127.0.0.1:54321'
const ADMIN = fs.readFileSync('supabase/functions/.env', 'utf8').match(/CLASSE_ADMIN_KEY=(.+)/)![1].trim()
const sha = (b: string) => createHash('sha256').update(b).digest('hex')
const call = async (code: string, action: string, data: unknown = {}, fn = 'classe/') => {
  const r = await fetch(`${URL_}/functions/v1/${fn}${action}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-classe': code }, body: JSON.stringify(data) })
  return { status: r.status, body: await r.json().catch(() => null) }
}
const parts = [{ title: 'Apartat', body: 'Text de prova', origin: 'Pàgina 1' }]
const meta = (text: string, x = {}) => ({ op: randomUUID(), id: '', revision: 0, sha: sha(text), size: Buffer.byteLength(text), title: `Apunts ${randomUUID()}`, topic: 'Tema', code: '0337', filename: 'a.txt', parts, ...x })
const put = (path: string, body: string) => fetch(`${URL_}/storage/v1${path}`, { method: 'PUT', headers: { 'Content-Type': 'application/octet-stream', 'x-upsert': 'true' }, body })
const publish = async (code: string, text: string, x = {}) => {
  const m = meta(text, x)
  const p = await call(code, 'prepare', m)
  if (p.status !== 200) return p
  if (p.body.upload) expect((await put(p.body.upload, text)).status).toBe(200)
  return call(code, 'publish', m)
}
const member = async (name: string) => (await call(ADMIN, 'invite', { name })).body.code as string

test.describe.configure({ mode: 'default' })
test('accés: només amb codi vàlid, i la revocació és immediata', async () => {
  expect((await call('', 'list')).status).toBe(401)
  expect((await call('x'.repeat(32), 'list')).status).toBe(401)
  const a = await member('Ona')
  const mine = await call(a, 'list')
  expect(mine.body.user).toMatchObject({ name: 'Ona', role: 'member' })
  expect(mine.body.members).toEqual([])
  expect(JSON.stringify(mine.body)).not.toContain('credential')
  expect((await call(a, 'invite', { name: 'X' })).status).toBe(403)
  expect((await call(a, 'revoke', { id: mine.body.user.id })).status).toBe(403)
  await call(ADMIN, 'revoke', { id: mine.body.user.id })
  expect((await call(a, 'list')).status).toBe(401)
  await call(ADMIN, 'revoke', { id: 'admin' })
  expect((await call(ADMIN, 'list')).status).toBe(200)
})
test('materials: publica, duplica, actualitza, baixa i retira', async () => {
  const [a, b] = [await member('Ona'), await member('Pau')]
  const text = `original ${randomUUID()}`
  const one = await publish(a, text)
  expect(one).toMatchObject({ status: 200, body: { revision: 1, author: 'Ona' } })
  expect((await publish(b, text)).status).toBe(409)
  expect((await publish(b, `${text}!`, { id: one.body.id, revision: 1 })).status).toBe(403)
  expect((await publish(a, `${text}!`, { id: one.body.id, revision: 0 })).status).toBe(409)
  const two = await publish(a, `${text} v2`, { id: one.body.id, revision: 1 })
  expect(two.body).toMatchObject({ id: one.body.id, revision: 2 })
  expect((await call(b, 'download', { id: one.body.id, revision: 1 })).status).toBe(409)
  const d = await call(b, 'download', { id: one.body.id, revision: 2 })
  expect(d.body.object_key).toBeUndefined()
  expect(await (await fetch(`${URL_}/storage/v1${d.body.file}`)).text()).toBe(`${text} v2`)
  expect((await call(b, 'remove', { id: one.body.id, revision: 2 })).status).toBe(403)
  expect((await call(ADMIN, 'remove', { id: one.body.id, revision: 2 })).status).toBe(200)
  expect((await call(b, 'download', { id: one.body.id, revision: 2 })).status).toBe(404)
  expect((await fetch(`${URL_}/storage/v1${d.body.file}`)).ok).toBe(false)
})
test('pujada interrompuda: es reprèn i no es duplica', async () => {
  const [a, b] = [await member('Ona'), await member('Pau')]
  const text = `tall ${randomUUID()}`
  const m = meta(text)
  await call(a, 'prepare', m)
  expect((await call(a, 'publish', m)).status).toBe(409) // Encara no hi ha bytes.
  expect((await call(b, 'prepare', m)).status).toBe(409) // Operació d’una altra persona.
  const again = await call(a, 'prepare', m)
  await put(again.body.upload, 'bytes diferents')
  expect((await call(a, 'publish', m)).status).toBe(400)
  await put((await call(a, 'prepare', m)).body.upload, text)
  const twins = await Promise.all([call(a, 'publish', m), call(a, 'publish', m)])
  expect(twins.map((x) => x.status)).toEqual([200, 200])
  expect(twins[0].body.id).toBe(twins[1].body.id)
  expect((await call(a, 'prepare', m)).body.done.id).toBe(twins[0].body.id)
})
test('límits de mida i format', async () => {
  const a = await member('Ona')
  expect((await call(a, 'prepare', meta('x', { size: 10 * 1024 * 1024 + 1 }))).status).toBe(413)
  expect((await publish(a, randomUUID(), { filename: 'a.exe' })).status).toBe(400)
  expect((await publish(a, randomUUID(), { parts: [{ title: 'A', body: ' ' }] })).status).toBe(400)
  expect((await call(a, 'desconeguda')).status).toBe(404)
})
test('tauler: revisió, visibilitat i permisos', async () => {
  const [a, b] = [await member('Ona'), await member('Pau')]
  const title = `Examen ${randomUUID()}`
  const p = await call(a, 'submit', { kind: 'date', content: { title, date: '2027-02-10', code: '0337', extra: 'no' } })
  expect((await call(b, 'submit', { kind: 'date', content: { title, date: '2027-02-10', code: '0337' } })).status).toBe(409)
  expect((await call(a, 'submit', { kind: 'date', content: { title, date: '2027-02-31' } })).status).toBe(400)
  expect((await call(a, 'submit', { kind: 'issue', content: { title, description: 'x', url: 'http://x.cat' } })).status).toBe(400)
  const sees = async (c: string) => (await call(c, 'board')).body.items.find((x: { id: string }) => x.id === p.body.id)
  expect(await sees(b)).toBeUndefined()
  expect((await sees(a)).content).toEqual({ title, date: '2027-02-10', code: '0337' })
  expect((await call(a, 'moderate', { id: p.body.id, action: 'approved' })).status).toBe(403)
  expect((await call(b, 'moderate', { id: p.body.id, action: 'removed' })).status).toBe(409)
  expect((await call(ADMIN, 'moderate', { id: p.body.id, action: 'approved' })).status).toBe(200)
  expect((await sees(b)).status).toBe('approved')
  expect((await call(a, 'moderate', { id: p.body.id, action: 'removed' })).status).toBe(200)
  expect(await sees(b)).toBeUndefined()
})
test('les taules i els fitxers són tancats sense la funció', async () => {
  const key = process.env.PUBLISHABLE || ''
  expect(key).not.toBe('')
  for (const table of ['member', 'material', 'contribution', 'upload']) {
    const r = await fetch(`${URL_}/rest/v1/${table}?select=*`, { headers: { apikey: key } })
    expect(r.ok ? await r.json() : [], table).toEqual([])
    expect((await fetch(`${URL_}/rest/v1/${table}`, { method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: '{}' })).ok).toBe(false)
  }
  const r = await fetch(`${URL_}/storage/v1/object/list/classe`, { method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: '{"prefix":""}' })
  expect(r.ok ? await r.json() : []).toEqual([])
})
test('salut: respon sense dades i només amb GET', async () => {
  const r = await fetch(`${URL_}/functions/v1/salut`)
  expect([r.status, await r.text()]).toEqual([200, 'ok'])
  expect((await fetch(`${URL_}/functions/v1/salut`, { method: 'POST' })).status).toBe(405)
})
test('manual: només membres i només codis coneguts', async () => {
  expect((await call('', 'manual', { code: '0338' }, '')).status).toBe(401)
  expect((await call(ADMIN, 'manual', { code: 'constructor' }, '')).status).toBe(404)
})
