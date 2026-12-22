// Reuneix les llicències de les biblioteques incloses a l’aplicació: npm run licenses
import fs from 'node:fs'
import path from 'node:path'

const lock = JSON.parse(fs.readFileSync('package-lock.json', 'utf8')).packages
const out = [`IntegraTest · Llicències de tercers

CONTINGUT
- Diccionari general de Softcatalà 3.0.9: GPL v2 o posterior i LGPL v2.1 o posterior. El text complet és dins de ca.zip (COPYING), al costat de les dades sense modificar.
  https://github.com/Softcatala/catalan-dict-tools
- Coordenades del mapa: GeoNames (CC BY 4.0) i Latitude.to.
- Guies de repàs pròpies: CC BY 4.0.

BIBLIOTEQUES`]
for (const [dir, info] of Object.entries(lock)) {
  if (!dir || info.dev || info.optional || !fs.existsSync(dir)) continue
  const file = fs.readdirSync(dir).find((f) => /^(licen[sc]e|copying)/i.test(f) && fs.statSync(path.join(dir, f)).isFile())
  out.push(`\n${'='.repeat(72)}\n${dir.replace(/^.*node_modules\//, '')} ${info.version} · ${info.license || ''}\n${file ? fs.readFileSync(path.join(dir, file), 'utf8').trim() : ''}`)
}
fs.writeFileSync('public/llicencies.txt', `${out.join('\n')}\n`)
console.log(out.length - 1, 'biblioteques')
