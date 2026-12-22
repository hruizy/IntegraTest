import { need } from './server.ts'

export function field(s: unknown, max = 120): string {
  need(typeof s === 'string' && s.trim() && s.length <= max, 400, 'Revisa els camps obligatoris i la longitud.')
  return s.trim()
}
type Raw = Record<string, unknown>
const pick = <K extends string>(x: unknown, names: K[], max = 1500) => Object.fromEntries(names.map((k) => [k, field((x as Raw | undefined)?.[k], max)])) as Record<K, string>
function link(s: unknown) {
  const v = field(s, 700)
  const u = /^https:\/\/\S+$/i.test(v) && URL.canParse(v) ? new URL(v) : null
  need(u && !u.username && !u.password, 400, 'Cal una font HTTPS.')
  return v
}

/** Valida i neteja una proposta del tauler. Només passen els camps coneguts. */
export function boardData(kind: unknown, p: Raw) {
  need(p && typeof p === 'object', 400, 'Falten les dades.')
  if (kind === 'date') {
    const { title, date } = pick(p, ['title', 'date'])
    need(/^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().startsWith(date), 400, 'Revisa la data.')
    return { date, title, code: p.code ? field(p.code, 30) : '' }
  }
  if (kind === 'service') {
    const source = (p.sources as unknown[][] | undefined)?.[0]?.[1]
    return { ...pick(p, ['title', 'who', 'what', 'contact', 'how', 'town', 'via', 'people', 'needs'], 700), sources: [['Font del servei', link(source)]] }
  }
  if (kind === 'issue') return { ...pick(p, ['title', 'description']), url: link(p.url) }
  need(kind === 'question', 400, 'Tipus desconegut.')
  const x = pick(p, ['ask', 'level', 'topic', 'goal', 'key', 'quote', 'code', 'version', 'source', 'section'])
  need(['Fàcil', 'Mitjana', 'Difícil'].includes(x.level) && /^[a-f0-9]{64}$/.test(x.source) && x.quote.length >= 8 && Array.isArray(p.opts) && p.opts.length === 4, 400, 'Pregunta incompleta.')
  const opts = p.opts.map((o) => pick(o, ['id', 'label', 'why']))
  need(new Set(opts.map((o) => o.id)).size === 4 && new Set(opts.map((o) => o.label.toLowerCase())).size === 4 && opts.some((o) => o.id === x.key), 400, 'Revisa les opcions i la clau.')
  return { ...x, opts }
}

export function cleanParts(raw: unknown) {
  need(Array.isArray(raw) && raw.length > 0 && raw.length <= 500, 400, 'Calen entre 1 i 500 apartats.')
  const parts = raw.map((p) => ({ title: field(p?.title, 300), body: typeof p?.body === 'string' ? (p.body as string).replaceAll('\0', '') : '', origin: String(p?.origin || '').slice(0, 200) }))
  need(parts.some((p) => p.body.trim()), 400, 'El document no té text.')
  return parts
}
