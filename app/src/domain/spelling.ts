import { strFromU8, unzipSync } from 'fflate'
import { canon, commonCA, grammarRules, termsCA } from './spelling-rules'
import { check, norm } from './text'

export { canon, commonCA }
export interface Issue {
  start: number
  end: number
  raw: string
  type: string
  reason: string
  alternatives: string[]
  dictionary: boolean
}

/** Lector del subconjunt FLAG long + SFX del diccionari general de Softcatalà. */
export function loadCatalan(zip: Uint8Array): Set<string> {
  const files = unzipSync(zip, { filter: (f) => f.name === 'ca.aff' || f.name === 'ca.dic' })
  const aff = strFromU8(files['ca.aff'])
  const dic = strFromU8(files['ca.dic'])
  const rules = new Map<string, { cut: number; tail: string; test: RegExp }[]>()
  const words = new Set(termsCA.map(canon))
  const forbidden = new Set<string>()
  for (const line of aff.split(/\r?\n/)) {
    if (!line.startsWith('SFX ')) continue
    const [, flag, cut, put, condition] = line.split(/\s+/)
    if (!condition || cut === 'Y' || cut === 'N') continue
    const tail = put.split('/')[0]
    if (!/^[a-zàèéíïòóúüç·0]+$/i.test(tail)) continue
    if (!rules.has(flag)) rules.set(flag, [])
    rules.get(flag)?.push({ cut: cut === '0' ? 0 : cut.length, tail: tail === '0' ? '' : tail, test: new RegExp(`${condition}$`) })
  }
  const lines = dic.split(/\r?\n/)
  check(lines.length > 210000 && rules.size > 20, 'Recursos de català incomplets.')
  for (let n = 1; n < lines.length; n++) {
    const [base, flags = ''] = lines[n].split('/')
    if (!/^[a-zàèéíïòóúüç·]+$/.test(base)) continue
    if (flags.includes('ZZ')) {
      forbidden.add(base)
      continue
    }
    words.add(base)
    for (let i = 0; i < flags.length; i += 2)
      for (const r of rules.get(flags.slice(i, i + 2)) || [])
        if (r.test.test(base)) words.add(base.slice(0, base.length - r.cut) + r.tail)
  }
  for (const word of forbidden) words.delete(word)
  return words
}

const ACCENTS: Record<string, string> = { a: 'à', e: 'èé', i: 'íï', o: 'òó', u: 'úü', c: 'ç' }

export function suggestions(word: string, words: Set<string>): string[] {
  const found = new Set<string>()
  const offer = (s: string) => { if (s !== word && words.has(s)) found.add(s) }
  const common = commonCA.get(word)
  if (common) offer(common)
  if (word.length > 32) return [...found]
  for (let i = 0; i < word.length; i++) {
    const a = word.slice(0, i)
    const b = word.slice(i + 1)
    for (const ch of ACCENTS[norm(word[i])] || '') offer(a + ch + b)
    if (word[i] === 'l') offer(`${a}l·l${b}`)
    if (word.slice(i, i + 2) === 'll') offer(`${a}l·l${b.slice(1)}`)
  }
  const sameLetters = [...found].filter((s) => norm(s) === norm(word))
  if (sameLetters.length) return sameLetters.slice(0, 4)
  if (common && found.has(common)) return [common]
  for (let i = 0; i <= word.length && found.size < 6; i++) {
    const a = word.slice(0, i)
    const b = word.slice(i + 1)
    offer(a + b)
    if (i + 1 < word.length) offer(a + word[i + 1] + word[i] + b.slice(1))
    for (const c of 'easirtocnlumdpgvfbqjwxyzhàèéïíòóúüç·') {
      offer(a + c + b)
      offer(a + c + word.slice(i))
    }
  }
  return [...found].slice(0, 4)
}

export function analyseText(value: string, words: Set<string>, personal: string[]): Issue[] {
  const issues: Issue[] = []
  const known = new Set(personal)
  const cache = new Map<string, string[]>()
  const protectedRanges = [...value.matchAll(/https?:\/\/\S+|\S+@\S+\.\S+/giu)].map((m) => [m.index, m.index + m[0].length])
  const flag = (start: number, raw: string, type: string, reason: string, choices: string[], dictionary = false) => {
    if (protectedRanges.some(([a, b]) => start >= a && start < b)) return
    const alternatives = choices.map((s) => (/^\p{Lu}/u.test(raw) ? s.charAt(0).toUpperCase() + s.slice(1) : s))
    issues.push({ start, end: start + raw.length, raw, type, reason, alternatives, dictionary })
  }
  for (const [re, type, reason, replace] of grammarRules)
    for (const m of value.matchAll(re)) flag(m.index, m[0], type, reason, [replace(m[0])])
  for (const m of value.matchAll(/[\p{L}\p{M}]+(?:·[\p{L}\p{M}]+)*/gu)) {
    const raw = m[0]
    const word = canon(raw)
    if (word.length < 2 || known.has(word) || words.has(word) || /^\p{Lu}{2,}/u.test(raw)) continue
    if (/^\p{Lu}/u.test(raw) && !commonCA.has(word) && value.trim() !== raw) continue
    if (!cache.has(word)) cache.set(word, suggestions(word, words))
    const opts = cache.get(word) as string[]
    flag(
      m.index, raw, 'Ortografia',
      opts[0] && norm(opts[0]) === norm(word)
        ? 'Revisa l’accent o la dièresi.'
        : 'Forma no reconeguda. Pot ser un nom propi, una variant o un terme especialitzat.',
      opts, true,
    )
  }
  return issues.sort((a, b) => a.start - b.start || b.end - a.end)
}
