// Recull els textos de la interfície. La prova d’idiomes comprova que tots tenen traducció.
import fs from 'node:fs'
import path from 'node:path'

const LIT = `'((?:[^'\\\\\\n]|\\\\.)*)'`
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []))
const unescape_ = (s) => s.replace(/\\n/g, '\n').replace(/\\(.)/g, '$1')
/** Literals que semblen text però no es mostren o no es tradueixen. */
const IGNORE = /^(?:[A-Z][a-zA-Z]*(?:Up|Down|Left|Right|Text|Element|Error)|Enter|Escape|Delete|Backspace|Tab|Home|End|DOMContentLoaded|Content-Type|IntegraTest.*|SHA-256|PDF|PNG|Català|Castellano|Android.*|iPhone.*|Ctrl.*|[A-Z\d_/ -]{1,12}|Font del servei|M\d.*|IOC.*)$/

export function collect() {
  const found = new Map()
  const add = (s, file) => { const v = unescape_(s); if (v.trim() && !IGNORE.test(v)) found.set(v, file) }
  for (const file of walk('src')) {
    const code = fs.readFileSync(file, 'utf8').replace(/^\s*\/\/.*$/gm, '').replace(/^import .*$/gm, '')
    const name = file.replaceAll('\\', '/')
    for (const m of code.matchAll(new RegExp(`\\b(?:t|UserError|AccessError)\\(${LIT}`, 'g'))) add(m[1], name)
    for (const m of code.matchAll(new RegExp(LIT, 'g'))) if (/^[A-ZÀ-Ý«][^=;<>]*$/.test(m[1]) && /[a-zà-ÿ]/.test(m[1])) add(m[1], name)
  }
  for (const file of walk('supabase/functions')) for (const m of fs.readFileSync(file, 'utf8').matchAll(new RegExp(`(?:need|Refusal|error:)[^\\n]*?${LIT}(?=\\)| \\})`, 'g'))) if (/^[A-ZÀ-Ý]/.test(m[1])) add(m[1], file.replaceAll('\\', '/'))
  return found
}
if (process.argv[1]?.endsWith('strings.mjs')) {
  const es = JSON.parse(fs.readFileSync('src/i18n/es.json', 'utf8'))
  const missing = [...collect()].filter(([k]) => !(k in es))
  let last = ''
  for (const [k, f] of missing.sort((a, b) => a[1].localeCompare(b[1]))) { if (f !== last) console.log(`# ${f}`); last = f; console.log(JSON.stringify(k).slice(1, -1)) }
  console.error(missing.length, 'sense traducció')
}
