// Genera src/content/*.json a partir de la versión inicial.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadLegacy } from './legacy.mjs'

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(app, 'src/content')
const legacy = loadLegacy()
const plain = (x) => JSON.parse(JSON.stringify(x))
const write = (name, data) => {
  fs.writeFileSync(path.join(out, name), `${JSON.stringify(data, null, 1)}\n`)
  console.log(name, Math.round(fs.statSync(path.join(out, name)).size / 1024), 'KiB')
}

const db = await legacy.seed()
legacy.addLevels(db)
write('study.json', plain({
  modules: legacy.MAP,
  sources: legacy.SOURCES,
  docs: db.docs.map(({ index, ...d }) => d),
  bank: db.bank,
}))
write('recull.json', plain({ info: legacy.recullInfo, rows: legacy.recullRows, checks: legacy.resourceCheck }))
write('serveis.json', plain(legacy.webServices))
write('cases.json', plain({ cases: legacy.simulator.cases, templates: legacy.simulator.templates }))

const legacyWeb = path.resolve(app, '../version inicial/web')
fs.copyFileSync(path.join(legacyWeb, 'lib/ca.zip'), path.join(app, 'src/assets/ca.zip'))
fs.copyFileSync(path.join(legacyWeb, 'cali.png'), path.join(app, 'src/assets/cali.png'))
fs.copyFileSync(path.join(legacyWeb, 'icon.png'), path.join(app, 'public/icon-512.png'))
fs.copyFileSync(path.join(legacyWeb, 'icon192.png'), path.join(app, 'public/icon-192.png'))
console.log({ docs: db.docs.length, bank: db.bank.length, recull: legacy.recullRows.length, web: legacy.webServices.length, groups: legacy.resources.count })
