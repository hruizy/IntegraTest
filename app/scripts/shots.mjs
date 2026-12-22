// Captures de revisió visual: node scripts/shots.mjs <amplada> <light|dark> ruta…
import { chromium } from '@playwright/test'
const [width, scheme, ...routes] = process.argv.slice(2)
const browser = await chromium.launch({ channel: 'chrome' })
const ctx = await browser.newContext({ viewport: { width: +width, height: +width < 500 ? 780 : 900 }, colorScheme: scheme, locale: 'ca-ES', serviceWorkers: 'block' })
const page = await ctx.newPage()
page.on('pageerror', (e) => console.log('ERROR', e.message.slice(0, 400)))
page.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text().slice(0, 400)) })
page.on('request', (r) => { if (!/^(http:\/\/localhost|data:|blob:)/.test(r.url())) console.log('EXTERN', r.url()) })
await page.goto('http://localhost:4173/IntegraTest/')
await page.waitForTimeout(1200)
for (const r of routes) {
  await page.goto(`http://localhost:4173/IntegraTest/#${r}`)
  await page.waitForTimeout(900)
  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  if (over > 0) console.log('DESBORDA', r, over)
  await page.screenshot({ path: `.shots/${r.replace(/\W+/g, '_') || 'home'}-${width}-${scheme}.png` })
}
await browser.close()
