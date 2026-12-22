import { describe, expect, it } from 'vitest'
import { collect } from '../../scripts/strings.mjs'
import ca from '../../src/i18n/ca.json'
import content from '../../src/i18n/content-ca.json'
import es from '../../src/i18n/es.json'

const marks = (s: string) => (s.match(/\{\{\w+\}\}/g) || []).sort()
describe('idiomes', () => {
  // content-ca.json: noms propis, contingut dels casos i valors interns que es queden en català.
  it('cada text de la interfície té traducció al castellà', () => {
    expect([...collect()].filter(([k]) => !(k in es) && !content.includes(k)).map(([k, f]) => `${f}: ${k}`)).toEqual([])
  })
  it('les traduccions conserven les variables', () => {
    for (const [k, v] of Object.entries(es)) if (!k.endsWith('_one')) expect(marks(v), k).toEqual(marks(k))
  })
  it('els singulars existeixen en els dos idiomes', () => {
    expect(Object.keys(es).filter((k) => k.endsWith('_one')).sort()).toEqual(Object.keys(ca).sort())
  })
})
