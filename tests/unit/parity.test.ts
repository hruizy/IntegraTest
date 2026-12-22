import fs from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { legacyAvailable, loadLegacy } from '../../scripts/legacy.mjs'
import { BUILTIN_BANK, BUILTIN_DOCS, MODULES } from '../../src/domain/content'
import { analyseSituation, distance, suggest } from '../../src/domain/orient'
import { adapt, adaptive, createSession, defaultPlan, draw, eligible, nextRepeat, partStats, score, validateQuestion } from '../../src/domain/quiz'
import { entries, findServices, groupCount, plainText, towns } from '../../src/domain/resources'
import { analyseText, loadCatalan } from '../../src/domain/spelling'
import { similar } from '../../src/domain/text'
import type { Plan, Session, Study } from '../../src/domain/types'

const plain = <T>(x: T): T => JSON.parse(JSON.stringify(x))
/** Generador determinista per repetir la mateixa barreja a les dues versions. */
function lcg(seed: number) {
  let s = seed
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 }
}

describe.skipIf(!legacyAvailable)('paritat amb la versió inicial', () => {
  let random = lcg(1)
  // biome-ignore lint/suspicious/noExplicitAny: API sense tipus de la versió inicial
  let old: any
  // biome-ignore lint/suspicious/noExplicitAny: idem
  let db: any
  let study: Study

  beforeAll(async () => {
    old = loadLegacy({ random: () => random() })
    db = await old.seed()
    old.addLevels(db)
    study = { modules: MODULES, docs: BUILTIN_DOCS, bank: BUILTIN_BANK, conflicts: [], flags: [], repeat: {} }
  })

  it('conté les mateixes 300 preguntes i 17 guies vàlides', () => {
    expect(BUILTIN_BANK).toHaveLength(300)
    expect(plain(db.bank)).toEqual(BUILTIN_BANK)
    expect(plain(db.docs).map(({ index, ...d }: { index: unknown }) => d)).toEqual(BUILTIN_DOCS)
    for (const q of BUILTIN_BANK) validateQuestion(q, BUILTIN_DOCS)
  })

  const plans: Partial<Plan>[] = [
    { general: true }, { general: true, level: 'Totes', count: 200 }, { general: true, level: 'Difícil', codes: ['0337', '0340'] },
    { parts: [{ id: 'u03370', w: 2 }, { id: 'u03371', w: 1 }], count: 7 }, { parts: [{ id: 'u03400', w: 1 }], expand: true, count: 15 },
    { parts: [{ id: 'u03400', w: 1 }], expand: true, codes: ['0337'], level: 'Totes' },
    { general: true, excluded: ['u03370'], codes: ['0337'], level: 'Fàcil' }, { general: true, topic: 'Lectura del conflicte', level: 'Totes', count: 30 },
    { general: true, codes: ['0179'] }, { general: true, review: 'flags', level: 'Totes' }, { general: true, review: 'errors', level: 'Totes' },
    { general: true, review: 'due', level: 'Totes' },
  ]
  it.each(plans.map((p, i) => [i, p] as const))('tria les mateixes preguntes · pla %i', (i, part) => {
    const p = { ...defaultPlan(), ...part }
    const repeat = { u03370q0: { wrong: true, streak: 0, due: 1 }, u03371q1: { wrong: false, streak: 2, due: Date.now() + 1e9 } }
    const extra = { flags: ['u03370q1', 'u03400q2'], repeat, conflicts: [{ id: 'c', ids: ['u03380', 'u03381'], reason: 'x', resolution: '' }] }
    const mine = { ...study, ...extra }
    const theirs = { ...db, ...extra }
    expect(eligible(mine, p).map((q) => q.id)).toEqual(old.eligible(theirs, p).map((q: { id: string }) => q.id))
    random = lcg(i + 7)
    const a = plain(old.draw(theirs, p))
    const original = Math.random
    Math.random = lcg(i + 7)
    try { expect(plain(draw(mine, p))).toEqual(a) } finally { Math.random = original }
  })

  it('puntua, adapta i programa el repàs igual', () => {
    const p = { ...defaultPlan(), general: true, level: 'Totes' as const, count: 20, penalty: 0.25, adaptive: true }
    const past: Session[] = [1, 2].map((n) => {
      const qs = BUILTIN_BANK.slice(n * 20, n * 20 + 12)
      const s = { ...createSession(qs, p, 'practice'), end: n * 1e6 }
      qs.forEach((q, i) => { if (i % 4) s.answers[q.id] = i % 3 ? q.key : q.opts.find((o) => o.id !== q.key)!.id })
      s.void = [qs[1].id]
      s.result = score(s)
      return s
    })
    for (const s of past) expect(plain(old.score(s))).toEqual(s.result)
    expect(past[0].result?.grade).not.toBe('0.00')
    const theirs = { ...db, history: past }
    old.setDb(theirs)
    random = lcg(5)
    const a = plain(old.coach.adaptive(p))
    const original = Math.random
    Math.random = lcg(5)
    let b: ReturnType<typeof adaptive>
    try { b = plain(adaptive(study, past, p)) } finally { Math.random = original }
    expect(b).toEqual(a)
    const s1 = createSession(plain(b), p, 'practice')
    const s2 = plain(s1)
    for (const s of [s1, s2]) s.answers[s.qs[0].id] = s.qs[0].key
    adapt(s1)
    old.coach.adapt(s2)
    expect(s1.qs.map((q) => q.id)).toEqual(s2.qs.map((q) => q.id))
    expect(partStats(past)).toHaveLength(new Set(past.flatMap((s) => s.qs.filter((q) => !s.void.includes(q.id)).map((q) => q.part))).size)
    const live = { ...db, repeat: {} as Record<string, unknown> }
    old.setDb(live)
    let mine: ReturnType<typeof nextRepeat> | undefined
    for (const [i, wrong] of [false, false, true, false, false, false, false, false, false].entries()) {
      const s = { qs: [BUILTIN_BANK[0]], answers: { [BUILTIN_BANK[0].id]: wrong ? 'x' : BUILTIN_BANK[0].key }, end: i * 1000 }
      old.trackAnswer(s, BUILTIN_BANK[0])
      mine = nextRepeat(mine, wrong, s.end)
      expect(plain(live.repeat[BUILTIN_BANK[0].id])).toEqual(mine)
    }
  })

  it('detecta enunciats semblants igual', () => {
    for (let i = 0; i < 299; i++) expect(similar(BUILTIN_BANK[i].ask, BUILTIN_BANK[i + 1].ask)).toBe(old.similar(BUILTIN_BANK[i].ask, BUILTIN_BANK[i + 1].ask))
  })

  it('té les mateixes fitxes, grups i text exportat', () => {
    expect(entries).toHaveLength(216)
    expect(groupCount).toBe(168)
    expect(entries.map((r) => [r.id, r.text, r.primary, r.keyText])).toEqual(plain(old.resources.entries).map((r: Record<string, string>) => [r.id, r.text, r.primary, r.keyText]))
    expect(entries.map(plainText)).toEqual(plain(old.resources.entries.map(old.resources.plain)))
  })

  it('cerca els recursos igual', () => {
    const queries = ['', 'feina discapacitat', 'lloguer', 'SAI', 'sense sostre', 'transport adaptat', 'violència de gènere', 'gent gran', '972 358 260', 'W19', 'addiccions joves', 'sin papeles', 'alquiler', 'zzz']
    let n = 0
    for (const q of queries)
      for (const town of ['', ...Object.keys(towns)])
        for (const [person, need, via, source] of [['', '', '', ''], ['jove', '', '', ''], ['', 'feina', '', ''], ['', 'urgent', 'tel', ''], ['tothom', '', '', 'web'], ['', 'general', '', 'doc']] as const) {
          const a = plain(old.resources.find({ q, town, person, need, via, source })).map((g: { id: string }[]) => g.map((r) => r.id))
          expect(findServices({ q, town, person, need, via, source }).map((g) => g.map((r) => r.id))).toEqual(a)
          n++
        }
    expect(n).toBe(1008)
  })

  it('orienta igual', () => {
    old.setDb(db)
    const texts = ['Dona amb dos fills, sense feina i amb dificultats per pagar el lloguer a Blanes.', 'Jove amb discapacitat que busca feina a Tordera', 'Avi sol, no pot anar al centre de dia, transport adaptat', 'Persona migrada sense papers i sense casa a Lloret', 'Angoixa i consum d’alcohol, tall de llum a Mataró', '']
    for (const t of texts) {
      const mine = analyseSituation(t)
      const theirs = plain(old.directory.analyse(t))
      expect(mine).toEqual(theirs)
      for (const k of mine.areas) expect(suggest(mine, k, entries).map((r) => r.id)).toEqual(plain(old.directory.options(theirs, k).map((r: { id: string }) => r.id)))
    }
    for (const a of 'BLPTIMSCAGR') for (const b of 'BLPTIMSCAGR') expect(distance(a, b)).toBe(old.directory.distance(a, b))
  })

  it('corregeix el català igual', () => {
    const words = loadCatalan(new Uint8Array(fs.readFileSync('src/assets/ca.zip')))
    expect(words.size).toBeGreaterThan(400000)
    const texts = [
      'Aixo es una prova de català. Hi han moltes persones que tenen que anar a el centre ,per a la educació.',
      'La la intervencio socail amb families necesita colaboració  i una questió dificil.Després avaluarem.',
      'En Jaume parla amb la treballadora. SAAC i genograma a https://exemple.cat/aixo o aixo@exemple.cat',
      BUILTIN_DOCS[0].parts[2].body, BUILTIN_DOCS[3].parts[1].body, 'Holaa', '',
    ]
    for (const t of texts) expect(analyseText(t, words, ['holaa'])).toEqual(plain(old.analyseCA(t, words, ['holaa'])))
    expect(analyseText(texts[0], words, []).length).toBeGreaterThan(4)
  })
})
