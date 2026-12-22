import { RECULL_CHECKS, RECULL_ROWS, type ServiceRow, WEB_ROWS } from './content'
import { access, alias, kinds, needs, people, specific, towns } from './taxonomy'
import { norm } from './text'

export { access, needs, people, towns }

/** Fitxa creada o importada per l’usuari. */
export interface LocalService {
  id: string
  title: string
  who: string
  what: string
  how: string
  contact: string
  town: string
  via: string
  people: string
  needs: string
  sources: [string, string][]
  date: number
  fromGroup?: boolean
}
export type ServiceContent = Omit<LocalService, 'id' | 'date' | 'fromGroup'>
export interface Service extends ServiceRow {
  people: string
  needs: string
  via: string
  group: string
  primary: string
  keyText: string
  text: string
  doc?: boolean
  personal?: boolean
  fromGroup?: boolean
  date?: number
  check?: [string, string]
  extra?: [string, string]
}

const shared = new Set('socbl socma feina cidoportal moli sil socform sepe tria ioc fpca continua fundae efundae actic'.split(' '))
export const REVIEWED = '18/12/2026'
const words = (x: string) => x.split(' ')
export const national = (r: Pick<Service, 'town'>) => r.town === 'CAT' || r.town === 'ES'

const AREAS: Record<string, string> = {
  CAT: 'Catalunya', ES: 'Tot l’Estat', BLPTI: 'Blanes, Lloret, Palafolls, Tordera i Pineda', PTI: 'Alt Maresme',
  BL: 'Blanes i Lloret', PT: 'Palafolls i Tordera',
}
export const coverage = (r: Pick<Service, 'town'>) => AREAS[r.town] || towns[r.town]
export const where = (r: Service) => (r.doc ? `Guia de ${towns[r.town]}` : coverage(r))

type Base = Omit<Service, 'primary' | 'keyText' | 'text' | 'group'> & { group?: string }

const docRows: Base[] = RECULL_ROWS.map((r) => {
  const [p, n, via = 'directe'] = kinds[r.kind as string]
  const entry: Base = { ...r, people: p, needs: n, via, doc: true, group: shared.has(r.kind as string) ? r.kind : r.id }
  if (r.kind === 'sil')
    entry.extra = ['ASPRONIS · Orientació i inserció de joves', 'https://www.aspronis.com/formacio-i-insercio/orientacio-i-insercio/']
  if (r.kind === 'social') {
    entry.check = RECULL_CHECKS[r.town]
    if (r.town === 'P') {
      entry.contact = '937 620 824 · serveissocials@palafolls.cat'
      entry.alert = 'El recull i el web municipal indiquen punts diferents. Confirma la ubicació abans de desplaçar-t’hi.'
    }
  }
  return entry
})

function enrich(r: Base): Service {
  const area = national(r) ? coverage(r) : [...r.town].map((x) => towns[x]).join(' ')
  const primary = norm([r.title, area, r.id].join(' '))
  const terms = words(`${r.needs} ${r.people}`).map((k) => alias[k] || '').join(' ')
  const labels = [...words(r.people).map((k) => people[k]), ...words(r.needs).map((k) => needs[k]), access[r.via]].join(' ')
  const keyText = norm([specific[r.id], r.what, r.who].join(' '))
  const phones = (r.contact.match(/\d{3} \d{3} \d{3}/g) || []).join('·').replaceAll(' ', '')
  const text = norm(
    [primary, keyText, r.kind === 'social' ? 'sensehabitatge aliments menjar' : '', r.contact, r.how, r.note, labels, terms, phones].join(' '),
  )
  return { ...r, primary, keyText, text, group: r.group || r.id }
}

export const entries: Service[] = [...docRows, ...(WEB_ROWS as Base[])].map(enrich)
export const groupCount = new Set(entries.map((r) => r.group)).size
export const recullCount = RECULL_ROWS.length
export const webCount = WEB_ROWS.length
export const allServices = (local: LocalService[] = []): Service[] =>
  local.length ? entries.concat(local.map((r) => enrich({ ...r, personal: true }))) : entries

export function queryWords(s: string) {
  return norm(s)
    .replace(/\b(?:sense papers|sin papeles)\b/g, 'irregular')
    .replace(/\badicc/g, 'addicc')
    .replace(/\b(?:treball|feina) amb suport\b/g, 'suport laboral')
    .replace(/\b(?:alquiler)\b/g, 'lloguer')
    .replace(/\b(?:sense sostre|sense llar|sense casa|sin techo)\b/g, 'sensehabitatge')
    .replace(/\b(?:violencia de genere|violencia masclista|violencia domestica)\b/g, 'violencia dona')
    .replace(/\b(?:gent gran|persones grans)\b/g, 'gentgran')
    .replace(
      /\b(?:telefon|contacte|busco|necessito|vull|persona|persones|una|uns|amb|de|les|els|als|al|en|la|el|per|un|que|del|dels|pel|pels|a|o|i|d|l)\b/g,
      ' ',
    )
    .split(/\s+/)
    .filter(Boolean)
}

export interface Filters {
  q?: string
  town?: string
  person?: string
  need?: string
  via?: string
  source?: '' | 'doc' | 'web' | 'local'
  /** Identificadors admesos quan es filtra per carpeta. */
  only?: Set<string>
}

/** Cerca i agrupa les fitxes equivalents de diverses guies. */
export function findServices(filters: Filters, list: Service[] = entries): Service[][] {
  const q = filters.q || ''
  const terms = queryWords(q)
  const hits: { r: Service; score: number }[] = []
  for (const r of list) {
    if (filters.only && !filters.only.has(r.id)) continue
    if (filters.town && !national(r) && !r.town.includes(filters.town)) continue
    if (filters.person && !words(r.people).includes(filters.person)) continue
    if (filters.need && !words(r.needs).includes(filters.need)) continue
    if (filters.via && r.via !== filters.via) continue
    if (filters.source && filters.source !== (r.personal ? 'local' : r.doc ? 'doc' : 'web')) continue
    if (!terms.every((w) => ` ${r.text}`.includes(` ${w}`))) continue
    let score = terms.reduce((n, w) => n + (` ${r.primary}`.includes(` ${w}`) ? 60 : 0) + (` ${r.keyText}`.includes(` ${w}`) ? 26 : 0), 0)
    if (terms.length && r.primary.includes(norm(q))) score += 85
    if (r.kind === 'social' && terms.includes('sensehabitatge')) score += 40
    if (terms.length && r.via === 'tel' && r.needs.includes('urgent')) score += 55
    if (terms.length === 1 && terms[0] === 'sensehabitatge' && r.id === 'W19') score += 90
    if (norm(q) === norm(r.id)) score += 1000
    if (r.kind === 'social' && (!filters.person || filters.person === 'tothom') && !filters.need && !terms.length) score += 80
    if (r.kind === 'social' && filters.need && filters.need !== 'general') score -= 15
    if (filters.town && r.town === filters.town) score += 35
    if (['marpi', 'sil', 'sioas', 'moli'].includes(r.kind as string) && (filters.need === 'feina' || terms.includes('feina') || terms.includes('laboral')))
      score += 48
    if (!national(r)) score += 4
    if (r.via === 'tel' && filters.need === 'urgent') score += 50
    hits.push({ r, score })
  }
  const groups = new Map<string, Service[]>()
  for (const { r } of hits.sort((a, b) => b.score - a.score || a.r.title.localeCompare(b.r.title, 'ca')))
    groups.set(r.group, [...(groups.get(r.group) || []), r])
  return [...groups.values()]
}

export const PRESETS: [string, string][] = [
  ['basic', 'Necessitats bàsiques'], ['feina', 'Feina'], ['casa', 'Habitatge'], ['mental', 'Salut mental'],
  ['proteccio', 'Violències'], ['acollida', 'Acollida'], ['autonomia', 'Autonomia'],
]

const PATTERN = /[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?<!\d)(?:[6789]\d{2} \d{3} \d{3}|116 111|112|061|024|012|020)(?!\d)/gi

/** Separa un text de contacte en fragments, amb enllaç quan és un telèfon o un correu. */
export function contactParts(str: string): { text: string; href?: string }[] {
  const out: { text: string; href?: string }[] = []
  let end = 0
  for (const m of str.matchAll(PATTERN)) {
    const t = m[0]
    const digits = t.replaceAll(' ', '')
    if (m.index > end) out.push({ text: str.slice(end, m.index) })
    out.push({ text: t, href: t.includes('@') ? `mailto:${t}` : `tel:${digits.length === 9 ? '+34' : ''}${digits}` })
    end = m.index + t.length
  }
  if (end < str.length) out.push({ text: str.slice(end) })
  return out
}
export const firstPhone = (r: Service) => contactParts(r.contact).find((p) => p.href?.startsWith('tel:'))

export const guide = (r: Service) => `${towns[r.town]} · fitxa ${r.id.slice(1)} · ${r.town === 'B' ? '05' : '08'}/11/2026`
export const sourceLabel = (r: Service) =>
  r.personal
    ? `${r.fromGroup ? 'Classe · còpia local' : 'Fitxa personal'} · ${new Date(r.date || 0).toLocaleDateString('ca-ES')}`
    : r.doc ? `Recull · ${guide(r)}` : `Web consultat el ${REVIEWED}`

export const plainText = (r: Service) =>
  [
    r.title, `${where(r)} · ${access[r.via]}`, r.who, r.what, r.alert, r.how, r.contact, r.note, sourceLabel(r),
    ...r.sources.map((x) => x[1]), r.check?.[1], r.extra?.[1],
  ].filter(Boolean).join('\n')

export const sheetText = (list: Service[]) =>
  ['IntegraTest · Recursos', 'Confirma l’accés i la disponibilitat amb cada servei. En cas de perill immediat, truca al 112.', ...list.map(plainText)].join('\n\n')

/** Itineraris de feina i formació dels cinc municipis del recull. */
export function paths(town: string): { title: string; text: string; services: Service[] }[] {
  const b = town === 'B'
  const routes = [
    ['Buscar feina', 'Consulta el servei local per preparar candidatures i el SOC per gestionar la demanda. Revisa les ofertes i, si escau, les prestacions.', b ? 'socbl slo feina sepe' : 'slo socbl socma borsa feina cidoportal sepe'],
    ['Reprendre els estudis', 'Demana orientació segons l’edat i els estudis previs. Compara vies d’accés i comprova quins desplaçaments exigeix la formació a distància.', 'cfa adults tria ioc'],
    ['Orientar una persona jove', 'Comença pel punt de joventut. Pregunta pels programes de formació i feina, els límits d’edat i si cal estar inscrit al SOC.', 'jov jovocup tast pfi'],
    ['Formar-se mentre es treballa', 'Consulta l’oferta de formació contínua i les opcions de formació a l’empresa.', b ? 'continua fundae digital examen efundae' : 'continua fundae fpca'],
    b
      ? ['Acreditar experiència', 'Prepara justificants de feina i formació. Consulta les competències que es poden acreditar i què caldria completar.', 'fpca']
      : ['Emprendre', 'Explica la idea al servei empresarial del territori. Prepara una previsió de despeses i ingressos i consulta convocatòries vigents.', 'empresa'],
    ['Superar barreres d’accés', 'Pregunta pel suport disponible per a la inserció, els tràmits o l’accés digital. Si hi ha necessitats socials, demana una valoració.', 'sil sioas marpi moli social oac bib'],
  ]
  const local = entries.filter((r) => r.doc && r.town === town)
  if (!local.length) return []
  return routes.map(([title, text, list]) => ({
    title, text, services: words(list).map((k) => local.find((x) => x.kind === k)).filter((x): x is Service => !!x),
  }))
}

export const offices = (town: string) => entries.find((r) => r.kind === 'social' && r.town === town)
