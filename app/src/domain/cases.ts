import raw from '../content/cases.json'
import { isText } from './text'

export interface CaseStudy {
  id: string; place: string; module: string; title: string; story: string; context: string; support: string
  risk: string; asset: string; needs: string[]; tags: string[]; goal: string; change: string
}
export interface Attempt {
  id: string
  case: string
  date: number
  step: number
  notes: Record<string, string>
  decisions: Record<string, number>
  links: string[]
  ratings: Record<string, string>
  extra?: boolean
}
export const CASES = raw.cases as CaseStudy[]
export type Template = [title: string, items: string[], columns: string[]]
export const TEMPLATES = raw.templates as unknown as Template[]
export const TEMPLATE_KINDS = ['Acollida', 'Informe', 'Observació', 'Intervenció', 'Vincles', 'Vincles', 'Grup', 'Diagnosi', 'Planificació', 'Coordinació', 'Avaluació', 'Disseny']
export const caseById = (id: string) => CASES.find((c) => c.id === id)

export const STAGES = ['Entrevista', 'Valoració', 'Objectiu SMART', 'Intervenció', 'Seguiment', 'Revisió']
export const DECISION_STEPS = [0, 3, 4]
export const FIELDS: [string, string][] = [
  ['risk', 'Riscos i informació que falta'],
  ['strength', 'Capacitats, vincles i factors de protecció'],
  ['specific', 'S · Quina acció concreta vol fer la persona?'],
  ['metric', 'M · Quin indicador es podrà observar?'],
  ['support', 'A · Quins suports la fan assolible?'],
  ['why', 'R · Per què és rellevant per a la persona?'],
  ['when', 'T · En quin termini?'],
  ['tasks', 'Acords, responsables i recursos necessaris'],
  ['reason', 'Justifica la selecció de serveis i el circuit d’accés'],
  ['follow', 'Seguiment, data de revisió i alternativa si falla el pla'],
]
export const RUBRIC: { title: string; hint: string; fields: number[] }[] = [
  { title: 'Valoració', hint: 'Has distingit dades, aspectes pendents i factors protectors?', fields: [0, 1] },
  { title: 'Objectiu', hint: 'L’acció és específica, mesurable, assolible, rellevant i temporal?', fields: [2, 3, 4, 5, 6] },
  { title: 'Derivació', hint: 'Has justificat el servei, el canal i les barreres d’accés?', fields: [7, 8] },
  { title: 'Seguiment', hint: 'Hi ha responsable, termini, indicador i alternativa?', fields: [9] },
]
export interface Choice { label: string; response: string; feedback: string; points: number }
const choice = (label: string, response: string, feedback: string, points: number): Choice => ({ label, response, feedback, points })

/** Cada resposta descriu una conseqüència possible dins la simulació. */
export function choices(c: CaseStudy, step: number): Choice[] {
  if (step === 0)
    return [
      choice('Què t’agradaria resoldre primer?', c.context, 'Una pregunta oberta permet concretar la demanda.', 2),
      choice('Què t’ha funcionat fins ara i amb qui comptes?', c.support, 'Identifiques suports. Explora també la prioritat immediata.', 2),
      choice('Ja he triat un servei. Et va bé si hi truco?', 'Abans m’agradaria explicar què necessito.', 'Proposar la solució tan aviat pot deixar necessitats ocultes.', 0),
    ]
  if (step === 3)
    return [
      choice('Preparar el contacte amb la persona i acordar què es pot explicar', 'La persona tria com fer el primer contacte i accepta revisar-ne el resultat.', 'L’acompanyament respecta la decisió i permet pactar límits.', 2),
      choice('Fer totes les gestions sense consultar', 'La persona atura la gestió perquè vol saber què es compartirà.', 'Revisa l’acord abans de continuar. No pressuposis consentiment.', 0),
      choice('Oferir opcions accessibles i pactar una comprovació posterior', 'La persona prefereix intentar la gestió amb una pauta escrita.', 'La gestió autònoma és vàlida si hi ha suports suficients i un seguiment acordat.', 2),
    ]
  return [
    choice('Donar el cas per tancat després de facilitar un telèfon', 'No hi ha constància que hagi pogut accedir al recurs.', 'Una derivació per si sola no acredita el resultat.', 0),
    choice('Revisar la barrera, acordar una alternativa i tornar a mesurar', 'La persona accepta provar un altre pas i fixa una data de retorn.', 'L’indicador permet comparar el resultat amb l’objectiu pactat.', 2),
    choice('Mantenir el servei triat i renegociar el termini amb suport provisional', 'La persona demana concretar el suport mentre espera.', 'Pot ser adequat si la necessitat queda coberta. Comprova la urgència.', 1),
  ]
}
export const decisionOf = (s: Attempt, c: CaseStudy, step: number): Choice | undefined => choices(c, step)[s.decisions[step]]
export const hasEvidence = (s: Attempt, i: number) =>
  RUBRIC[i].fields.every((n) => isText(s.notes[FIELDS[n][0]])) && (i !== 2 || s.links.length > 0)
export const decisionScore = (s: Attempt, c: CaseStudy) =>
  DECISION_STEPS.reduce((n, step) => n + (decisionOf(s, c, step)?.points || 0), 0)
export const selfScore = (s: Attempt) =>
  RUBRIC.every((_, i) => s.ratings[i]) ? Object.values(s.ratings).reduce((a, n) => a + Number(n), 0) : null

const esc = (x: unknown) =>
  String(x ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)
const para = (t?: string) => `<p>${esc(t || 'Pendent de concretar').replaceAll('\n', '<br>')}</p>`
const grid = (cols: string[]) =>
  `<table><tbody><tr>${cols.map((t) => `<th>${esc(t)}</th>`).join('')}</tr>${`<tr>${'<td><p></p></td>'.repeat(cols.length)}</tr>`.repeat(3)}</tbody></table><p></p>`
const heading = (title: string) =>
  `<h1>${esc(title)}</h1>${para(`Exercici formatiu · Dades fictícies · ${new Date().toLocaleDateString('ca-ES')}`)}`

export function caseDocument(s: Attempt, templateIndex: number, services: { title: string; text: string }[]) {
  const c = caseById(s.case) as CaseStudy
  const [name, , cols] = TEMPLATES[templateIndex]
  const title = `${name} · ${c.title}`
  const said = s.extra ? `${c.context} ${c.support}` : decisionOf(s, c, 0)?.response
  const html =
    heading(title) + `<h2>Situació inicial</h2>${para(c.story)}<h2>Entrevista</h2>${para(said)}${para(s.notes.interview)}` +
    FIELDS.map(([key, label]) => `<h2>${esc(label)}</h2>${para(s.notes[key])}`).join('') +
    `<h2>Serveis per contrastar</h2>${services.map((r) => `<h3>${esc(r.title)}</h3>${para(r.text)}`).join('') || para()}` +
    `<h2>Simulació i decisions</h2>${DECISION_STEPS.map((step) => {
      const a = decisionOf(s, c, step)
      return (step === 4 ? para(c.change) : '') + para(a && `${a.label} · ${a.response}`)
    }).join('')}${grid(cols)}`
  return { title, html }
}

export function templateDocument(i: number) {
  const [title, items, cols] = TEMPLATES[i]
  const diagram = [4, 5, 6].includes(i) ? para('Prepara el diagrama a Dibuix i afegeix-lo amb Insereix dibuix.') : ''
  return { title, html: `${heading(title)}${items.map((t) => `<h2>${esc(t)}</h2><p>Escriu aquí…</p>`).join('')}${grid(cols)}${diagram}` }
}
