// El recull (130 fitxes) no és al repositori: no se n’ha confirmat el permís de redistribució.
// Si falta, es crea buit i l’aplicació funciona amb les 86 fitxes pròpies.
import fs from 'node:fs'

const dir = new URL('../src/content/', import.meta.url)
if (!fs.existsSync(new URL('recull.json', dir))) fs.copyFileSync(new URL('recull.empty.json', dir), new URL('recull.json', dir))
