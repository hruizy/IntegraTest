import 'fake-indexeddb/auto'
import { createHash } from 'node:crypto'
import { beforeAll, describe, expect, it } from 'vitest'
import { legacyAvailable, loadLegacy } from '../../scripts/legacy.mjs'
import { createBackup, readPackage, writeSnapshot } from '../../src/data/backup'
import { db, rows, TABLES } from '../../src/data/db'
import { drawingFixture } from './fixtures'

const file = (x: unknown) => new File([JSON.stringify(x)], 'copia.json')

describe.skipIf(!legacyAvailable)('migració i còpies', () => {
  // biome-ignore lint/suspicious/noExplicitAny: API sense tipus de la versió inicial
  let old: any
  // biome-ignore lint/suspicious/noExplicitAny: idem
  let data: any
  let pack: unknown
  beforeAll(async () => {
    old = loadLegacy({})
    data = await old.seed()
    old.addLevels(data)
    old.setDb(data)
    data.settings.name = 'Prova'
    // Un original, amb la seva empremta
    const raw = Buffer.from('%PDF contingut de prova')
    data.docs.push({ ...structuredClone(data.docs[0]), id: 'propi1', title: 'Apunts propis', public: false, parts: [{ id: 'propi1p', title: 'A', body: 'Text dels apunts.', origin: 'Pàgina 1' }], raw: `data:application/octet-stream;base64,${raw.toString('base64')}`, hash: createHash('sha256').update(raw).digest('hex'), personalNote: 'La meva nota' })
    data.bank[3].state = 'hold'
    data.bank[3].issues = 'Dubte'
    // Dues sessions acabades i una d’oberta
    const plan = (id: string) => ({ ...structuredClone(data.plans[0] || {}), id, name: 'Test', date: '', codes: [], parts: [{ id: data.docs[0].parts[0].id, w: 1 }], excluded: [], focus: '', count: 3, level: 'Totes', minutes: 0, penalty: 0.33, floor: 0, exam: false, extra: false, old: false })
    const session = (id: string, from: number, end: number) => {
      const qs = structuredClone(data.bank.slice(from, from + 3))
      // biome-ignore lint/suspicious/noExplicitAny: idem
      const s: any = { plan: plan(id), qs, at: 1, void: [], answers: { [qs[0].id]: qs[0].key, [qs[1].id]: qs[1].opts.find((o: { id: string }) => o.id !== qs[1].key).id }, start: end - 60000, end, elapsed: 60000 }
      s.result = old.score(s)
      return s
    }
    data.history = [session('h2', 10, 1700000900000), session('h1', 20, 1700000000000)]
    data.session = { ...session('viva', 30, 0) }
    delete data.session.result
    data.flags = [data.bank[5].id]
    data.repeat = { [data.bank[0].id]: { streak: 2, due: 1800000000000 } }
    data.documents = [{ id: 'nota1', title: 'Informe', html: '<h1>Hola</h1><p>Text <b>important</b></p>', updated: 1700000000000 }]
    data.drawings = [{ id: 'dib1', title: 'Genograma', updated: 1700000000000, objects: drawingFixture }]
    data.dictionary = ['integratest']
    data.agenda = [{ id: 'a1', title: 'Examen', date: '2027-01-15', code: '0337' }]
    data.savedServices = [{ id: old.webServices[0]?.id || 'web0', folder: 'Blanes' }]
    data.verified = { web0: 1700000000000 }
    const plain = JSON.parse(JSON.stringify(data))
    old.validateDB(plain) // El perfil de prova és vàlid per a la versió inicial.
    pack = JSON.parse(JSON.stringify(await old.envelope('backup', plain)))
  })

  const migrate = async () => {
    const p = await readPackage(file(pack))
    if (p.type !== 'backup') throw Error('tipus')
    return writeSnapshot(p.snapshot)
  }

  it('conserva tot el perfil de la versió 2', async () => {
    const pid = await migrate()
    expect((await db.profiles.get(pid))?.name).toBe('Prova')
    expect((await db.profiles.get(pid))?.dictionary).toEqual(['integratest'])
    const docs = await rows('docs', pid)
    expect(docs.map((d) => d.id)).toEqual(['propi1'])
    expect(docs[0]).toMatchObject({ personalNote: 'La meva nota', hasFile: true })
    const [f] = await rows('files', pid)
    expect(await f.blob.text()).toBe('%PDF contingut de prova')
    expect(await rows('questions', pid)).toMatchObject([{ id: data.bank[3].id, state: 'hold', issues: 'Dubte' }])
    const sessions = (await rows('sessions', pid)).sort((a, b) => b.end - a.end)
    expect(sessions).toHaveLength(3)
    expect(sessions.slice(0, 2).map((s) => s.result)).toEqual(JSON.parse(JSON.stringify(data.history.map((h: { result: unknown }) => h.result))))
    expect(sessions[2]).toMatchObject({ end: 0, answers: JSON.parse(JSON.stringify(data.session.answers)) })
    expect(await rows('notes', pid)).toEqual(data.documents.map((x: object) => JSON.parse(JSON.stringify(x))))
    expect(await rows('drawings', pid)).toEqual(JSON.parse(JSON.stringify(data.drawings)))
    expect(await rows('agenda', pid)).toMatchObject([{ title: 'Examen', date: '2027-01-15' }])
    expect(await rows('flags', pid)).toEqual([{ id: data.bank[5].id }])
    expect(await rows('repeats', pid)).toEqual([{ id: data.bank[0].id, streak: 2, due: 1800000000000 }])
    expect(await rows('serviceMeta', pid)).toMatchObject([{ id: 'web0', verified: 1700000000000 }])
  })

  it('la còpia ZIP torna exactament les mateixes dades', async () => {
    const a = await migrate()
    const { blob } = await createBackup(a)
    const p = await readPackage(new File([blob], 'copia.zip'))
    if (p.type !== 'backup') throw Error('tipus')
    const b = await writeSnapshot(p.snapshot)
    for (const t of TABLES.filter((x) => x !== 'files' && x !== 'queue')) expect(await rows(t, b), t).toEqual(await rows(t, a))
    expect(await (await rows('files', b))[0].blob.text()).toBe('%PDF contingut de prova')
  })

  it('rebutja còpies modificades', async () => {
    const bad = structuredClone(pack) as { data: { settings: { name: string } } }
    bad.data.settings.name = 'Un altre'
    await expect(readPackage(file(bad))).rejects.toThrow('incomplet')
    const { blob } = await createBackup(await migrate())
    const bytes = new Uint8Array(await blob.arrayBuffer())
    bytes[Math.floor(bytes.length / 2)] ^= 255
    await expect(readPackage(new File([bytes], 'x.zip'))).rejects.toThrow()
  })
})
