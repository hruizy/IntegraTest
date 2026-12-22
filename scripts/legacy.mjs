// Ejecuta la versión inicial en un contexto aislado, sin modificarla.
// Sirve para extraer el contenido y como referencia en los tests de paridad.
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../version inicial/web')
const files = ['map', 'bank', 'levels', 'core', 'app', 'install', 'classroom', 'results', 'catala', 'cali', 'studio', 'word', 'editor', 'drawing', 'recull', 'serveis', 'recursos', 'directory', 'cases', 'coach', 'community']

// Sense el recull (exclòs del repositori), la versió inicial no es pot executar sencera.
export const legacyAvailable = files.every((f) => fs.existsSync(path.join(root, `${f}.js`)))

/** @param {{random?:()=>number, now?:()=>number}} options */
export function loadLegacy({ random, now } = {}) {
  const element = () => ({
    textContent: '', innerHTML: '', value: '', style: {}, dataset: {}, classList: { add() {}, remove() {} },
    addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], append() {}, replaceChildren() {}, close() {}, focus() {},
  })
  const document = { ...element(), hidden: false, documentElement: element(), body: element(), querySelector: () => element(), createElement: element }
  const math = Object.create(Math)
  if (random) math.random = random
  class FakeDate extends Date {
    constructor(...args) { super(...(args.length ? args : [now ? now() : Date.now()])) }
    static now() { return now ? now() : Date.now() }
  }
  const context = vm.createContext({
    console, document, structuredClone, crypto: globalThis.crypto, TextEncoder, TextDecoder, URL, Blob, setTimeout, clearTimeout,
    setInterval, clearInterval, performance, fetch: globalThis.fetch, CSS: {}, Math: math, Date: FakeDate,
    navigator: { onLine: true }, location: { protocol: 'https:', origin: 'https://test.invalid', href: 'https://test.invalid/' },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, matchMedia: () => ({ matches: false }), addEventListener() {},
  })
  context.window = context
  context.globalThis = context
  const code = files.map((f) => fs.readFileSync(path.join(root, `${f}.js`), 'utf8').replace(/^'use strict';/, '')).join('\n;\n')
  vm.runInContext(`${code}
;globalThis.legacy={MAP,SOURCES,seed,addLevels,validQ,score,eligible,draw,similar,norm,envelope,unbox,validateDB,coach,resources,directory,simulator,analyseCA,suggestionsCA,commonCA,termsCA,trackAnswer,rebuildRepeat,contrast,recullRows,recullInfo,webServices,resourceCheck,
 setDb(v){db=v;pid='test';page='progress'},getDb(){return db}};`, context, { filename: 'legacy.js' })
  return context.legacy
}
