// Captures de pantalles interiors: node scripts/flow-shots.mjs <amplada> <light|dark>
import { chromium } from '@playwright/test'
const [width, scheme] = process.argv.slice(2)
const browser = await chromium.launch({ channel: 'chrome' })
const base = 'http://localhost:4173/IntegraTest/'
let n = 0
async function run(name, route, steps) {
  const ctx = await browser.newContext({ viewport: { width: +width, height: +width < 500 ? 740 : 820 }, colorScheme: scheme, serviceWorkers: 'block', hasTouch: +width < 500 })
  const page = await ctx.newPage()
  page.setDefaultTimeout(5000)
  page.on('pageerror', (e) => console.log(name, 'ERROR', e.message.slice(0, 300)))
  const shot = async (s) => { await page.waitForTimeout(450); n++; await page.screenshot({ path: `.shots/flow-${name}-${s}-${width}-${scheme}.png` }) }
  try { await page.goto(`${base}#${route}`); await steps(page, shot) } catch (e) { console.log(name, e.message.split('\n')[0]) }
  await ctx.close()
}
const cont = (p) => p.getByRole('button', { name: 'Continua' }).click()
await Promise.all([
  run('test', '/estudi/test', async (p, shot) => {
    await p.getByRole('checkbox').first().click(); await shot('a'); await cont(p); await shot('b'); await cont(p); await shot('c')
    await p.getByRole('button', { name: /^Practica/ }).click(); await p.waitForTimeout(500); await p.keyboard.press('a'); await shot('d')
    for (let i = 0; i < 4; i++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(120); await p.keyboard.press('b'); await p.waitForTimeout(120) }
    await p.getByRole('button', { name: /Pregunta/ }).first().click(); await shot('e'); await p.getByRole('button', { name: 'Acaba i corregeix' }).last().click()
    await p.waitForTimeout(300); await p.locator('[role=dialog],[role=alertdialog]').last().getByRole('button', { name: /Acaba/ }).click(); await shot('f')
    await p.goto(`${base}#/`); await shot('g')
  }),
  run('cas', '/practica/casos', async (p, shot) => { await p.getByRole('button', { name: 'Comença el cas' }).first().click(); await p.waitForTimeout(400); await p.getByRole('group', { name: 'Actuacions' }).getByRole('button').first().click(); await shot('a'); await cont(p); await cont(p); await shot('b') }),
  run('nota', '/practica/plantilles', async (p, shot) => { await p.getByRole('button', { name: 'Crea el document' }).nth(3).click(); await shot('a') }),
  run('dibuix', '/documents/fitxers', async (p, shot) => { await p.getByRole('button', { name: 'Dibuix nou' }).first().click(); await p.waitForTimeout(600); const b = await p.locator('canvas').first().boundingBox(); await p.mouse.move(b.x + 80, b.y + 80); await p.mouse.down(); await p.mouse.move(b.x + 180, b.y + 160, { steps: 8 }); await p.mouse.up(); await shot('a') }),
  run('cerca', '/', async (p, shot) => { await p.waitForTimeout(500); await p.keyboard.press('Control+k'); await shot('a'); await p.getByRole('combobox').fill('habitatge'); await shot('b') }),
  run('recurs', '/recursos/directori', async (p, shot) => { await p.getByRole('button', { name: 'Obre la fitxa' }).first().click(); await shot('a') }),
  run('orienta', '/recursos/orienta', async (p, shot) => { await p.getByRole('main').locator('textarea').fill('Una mare de Blanes amb dos fills no pot pagar el lloguer.'); await cont(p); await shot('a') }),
  run('corrector', '/documents/corrector', async (p, shot) => { await p.getByRole('main').locator('textarea').fill('Aquesta frasse té una errada i tinc que revisarla.'); await p.getByRole('button', { name: 'Revisa el text' }).click(); await p.waitForTimeout(2500); await shot('a') }),
  run('importa', '/estudi/importa', async (p, shot) => { await p.locator('textarea').fill('# Tema 1\nLa mediació comunitària.\n# Tema 2\nLa participació.'); await p.getByRole('button', { name: 'Revisa el text' }).click(); await shot('a') }),
])
await browser.close()
console.log(n, 'captures')
