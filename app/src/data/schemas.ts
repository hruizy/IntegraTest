import { z } from 'zod'
import { CASES } from '@/domain/cases'
import { access, needs, people, towns } from '@/domain/resources'
import { isId, RASTER, safeHttps } from '@/domain/text'
import { LEVELS } from '@/domain/types'

// La política CSP no permet generar codi en temps d’execució.
z.config({ jitless: true })

const id = z.string().refine(isId)
const text = z.string().refine((s) => s.trim().length > 0)
const num = z.number().finite()

export const zPart = z.object({ id, title: text, body: z.string(), origin: z.string().optional() })
export const zModule = z.object({
  code: id, name: text, alias: z.string().optional(), year: z.string().optional(), hours: num, work: num, src: num.optional(),
  refs: z.array(num).default([]), units: z.array(z.string()).default([]), ra: z.array(z.tuple([z.string(), z.string()])).default([]),
})
export const zDoc = z.object({
  id, code: id, title: text, parts: z.array(zPart).min(1), version: text, author: z.string().default(''), date: z.string().default(''),
  license: z.string().default('Privat'), refs: z.array(z.number().int()).default([]), public: z.boolean().default(false),
  tags: z.string().default(''), unit: z.string().default(''), hash: z.string(), url: z.string().optional(), filename: z.string().optional(),
  old: z.boolean().optional(), extracted: z.array(zPart).optional(), warnings: z.array(z.string()).optional(), personalNote: z.string().optional(),
  group: z.object({ origin: z.string(), id: z.string(), revision: num }).optional(), hasFile: z.boolean().optional(),
})
export const zOption = z.object({ id, label: text, why: text })
/** Pregunta tal com arriba d’un xat o d’un paquet. */
export const zRawQuestion = z.object({
  doc: z.string(), part: z.string(), code: z.string(), version: z.string(), topic: text, goal: text, level: z.enum(LEVELS), ask: text,
  quote: text, opts: z.array(zOption).length(4), key: z.string(),
})
export const zQuestion = zRawQuestion.extend({
  id, state: z.enum(['active', 'pending', 'hold', 'retired']), review: z.string().default(''), issues: z.string().default(''),
  public: z.boolean().default(false), extra: z.boolean().optional(),
})
export const zPlan = z.object({
  id, name: z.string(), date: z.string().default(''), codes: z.array(z.string()), parts: z.array(z.object({ id, w: num.positive() })),
  excluded: z.array(z.string()), focus: z.string().default(''), count: z.number().int().positive(), level: z.enum([...LEVELS, 'Totes']),
  minutes: num, penalty: num, floor: num, general: z.boolean().default(false), expand: z.boolean().default(false),
  review: z.enum(['', 'errors', 'flags', 'due']).catch(''), topic: z.string().optional(), adaptive: z.boolean().optional(), retry: z.boolean().optional(),
})
const zResult = z.object({ ok: num, fail: num, blank: num, n: num, grade: z.string() })
const zSessionBase = z.object({
  id: id.optional(), qs: z.array(zQuestion).min(1), plan: zPlan, mode: z.enum(['practice', 'exam']).default('practice'), at: z.number().int().min(0),
  answers: z.record(z.string(), z.string()), void: z.array(z.string()), left: num.nullable().default(null), seen: z.array(z.string()).optional(),
  end: num.default(0), result: zResult.optional(),
})
export const zSession = zSessionBase.extend({
  original: zSessionBase.optional(),
  changes: z.array(z.object({
    index: z.number().int(), decision: z.enum(['Comentari', 'Anul·lada', 'Correcció']), reason: text, before: zResult, after: zResult,
    time: num, previous: zQuestion,
  })).optional(),
})
export const zRepeat = z.object({ wrong: z.boolean().optional(), streak: z.number().int(), due: num })
export const zConflict = z.object({ id: id.optional(), ids: z.array(z.string()).min(2), reason: z.string(), resolution: z.string().default('') })
export const zAgenda = z.object({ id, title: text, date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), code: z.string().default(''), shared: z.string().optional() })
export const zEssay = z.object({ id: id.optional(), ask: text, quote: text, answer: text, rating: text, at: num })
export const zAttempt = z.object({
  id, case: z.string().refine((c) => CASES.some((x) => x.id === c)), date: num, step: z.number().int().min(0).max(5),
  notes: z.record(z.string(), z.string()), decisions: z.record(z.string(), z.number().int().min(0).max(2)), links: z.array(z.string()),
  ratings: z.record(z.string(), z.string()), extra: z.boolean().optional(),
})
export const zNote = z.object({ id, title: text, html: z.string(), updated: num.default(0) })
const color = z.string().regex(/^#[\da-f]{6}$/i)
const coord = num.min(-1e5).max(1e5)
const box = { x: coord, y: coord, w: coord, h: coord }
const ink = { ...box, color, width: num.min(0).max(1e3) }
export const zShape = z.union([
  z.object({ kind: z.enum(['pen', 'erase']), ...ink, points: z.array(z.tuple([num, num])).min(1) }),
  z.object({ kind: z.enum(['line', 'arrow', 'rect', 'ellipse']), ...ink }),
  z.object({ kind: z.literal('text'), ...ink, text }),
  z.object({ kind: z.literal('image'), ...box, src: z.string().regex(RASTER) }),
])
export const zDrawing = z.object({ id, title: text, objects: z.array(zShape), updated: num.default(0) })
const short = text.max(700)
const oneOf = (map: Record<string, string>) => z.string().refine((k) => Object.hasOwn(map, k))
export const zServiceContent = z.object({
  title: short, who: short, what: short, how: short, contact: short, town: oneOf({ ...towns, CAT: '' }), via: oneOf(access),
  people: oneOf(people), needs: oneOf(needs), sources: z.array(z.tuple([text, z.string().refine(safeHttps)])).length(1),
})
export const zService = zServiceContent.extend({ id, date: num, fromGroup: z.boolean().optional() })
export const zSettings = z.object({
  centre: z.string().default(''), year: z.string().default(''), plan: z.string().default(''), size: num.default(100),
  caliHide: z.boolean().optional(), caliQuiet: z.boolean().optional(), caliStill: z.boolean().optional(),
})
export const zProfile = z.object({
  id, name: text, created: num, settings: zSettings, dictionary: z.array(text).default([]),
  moduleMeta: z.record(z.string(), z.object({ alias: z.string(), year: z.string() })).default({}), lastBackup: num.optional(),
})
