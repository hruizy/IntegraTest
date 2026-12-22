// Imatges del README: npm run images.
import { spawn, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import { chromium } from '@playwright/test'

const PORT = '4178'
const base = `http://localhost:${PORT}/IntegraTest/`
const build = spawnSync('npx vite build --outDir dist-readme', { shell: true, encoding: 'utf8' })
if (build.status) throw new Error(build.stderr || build.stdout)
const server = spawn(process.execPath, ['scripts/serve.mjs'], { env: { ...process.env, ROOT: 'dist-readme', PORT } })
await new Promise((ok) => { server.stdout.once('data', ok) })
const browser = await chromium.launch({ channel: 'chrome' })
const shots = {}
const next = (p) => p.getByRole('button', { name: 'Continua' }).click()

async function shot(name, { mobile, dark, route = '/' }, steps) {
  const ctx = await browser.newContext({
    viewport: mobile ? { width: 390, height: 800 } : { width: 1280, height: 800 }, deviceScaleFactor: mobile ? 2 : 1.5,
    colorScheme: dark ? 'dark' : 'light', locale: 'ca-ES', serviceWorkers: 'block', reducedMotion: 'reduce',
  })
  const page = await ctx.newPage()
  page.setDefaultTimeout(8000)
  await page.goto(`${base}#${route}`)
  await page.getByRole('main').waitFor()
  await page.waitForTimeout(700)
  await steps?.(page)
  await page.waitForTimeout(500)
  shots[name] = `data:image/png;base64,${(await page.screenshot()).toString('base64')}`
  await ctx.close()
}
/** Comença un test i respon les primeres preguntes. */
const quiz = async (p) => {
  await p.getByRole('checkbox').first().click()
  await next(p)
  await next(p)
  await p.getByRole('button', { name: /^Practica/ }).click()
  await p.waitForTimeout(500)
  await p.keyboard.press('a')
}
const css = `<style>
@font-face { font-family: B; src: url(data:font/woff2;base64,${fs.readFileSync('node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2', 'base64')}); font-weight: 200 800 }
@font-face { font-family: F; src: url(data:font/woff2;base64,${fs.readFileSync('node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2', 'base64')}); font-weight: 300 900 }
* { margin: 0; box-sizing: border-box } body { background: transparent; font-family: F }
.phone { border: 9px solid #1c1c1f; border-radius: 42px; background: #1c1c1f; display: block; outline: 1px solid #ffffff2e }
</style>`

/** Compon una imatge amb HTML i la desa en WebP. */
async function compose(name, width, height, html) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1.5 })
  await page.setContent(css + html)
  await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]))
  const png = (await page.screenshot({ omitBackground: true })).toString('base64')
  const webp = await page.evaluate(async (data) => {
    const img = new Image()
    img.src = `data:image/png;base64,${data}`
    await img.decode()
    const c = document.createElement('canvas')
    c.width = img.width
    c.height = img.height
    c.getContext('2d').drawImage(img, 0, 0)
    return c.toDataURL('image/webp', 0.88).split(',')[1]
  }, png)
  fs.writeFileSync(`docs/${name}.webp`, Buffer.from(webp, 'base64'))
  await page.close()
}

try {
  await Promise.all([
    shot('inici', {}),
    shot('temari', { route: '/estudi/temari/it0020' }),
    shot('test', { route: '/estudi/test' }, quiz),
    shot('recursos', { route: '/recursos/directori' }),
    shot('fosc', { dark: true }),
    shot('m-inici', { mobile: true }),
    shot('m-temari', { mobile: true, dark: true, route: '/estudi/temari/it0020' }),
    shot('m-test', { mobile: true, route: '/estudi/test' }, quiz),
    shot('m-casos', { mobile: true, dark: true, route: '/practica/casos' }),
  ])
  const cali = `data:image/png;base64,${fs.readFileSync('src/assets/cali.png', 'base64')}`
  const frame = (s) => `<img src="${shots[s]}" style="width:1000px;display:block;border-radius:18px;border:1px solid #8b988f66">`
  await Promise.all([
    compose('portada', 1280, 560, `<div style="position:relative;width:1280px;height:560px;border-radius:32px;overflow:hidden;background:#103f38;color:#fff">
      <div style="position:absolute;right:-90px;top:-120px;width:760px;height:760px;border-radius:50%;background:#1b6357"></div>
      <div style="position:absolute;left:64px;top:96px;width:460px">
        <span style="display:inline-block;transform:rotate(-4deg);background:#d8f48a;color:#103f38;font:italic 800 34px B;padding:6px 14px 9px;border-radius:14px">it</span>
        <h1 style="font:800 66px/1 B;letter-spacing:-.03em;margin:26px 0 18px">IntegraTest</h1>
        <p style="font:500 25px/1.4 F;color:#dfeee6">Estudia Integración Social a tu ritmo, en el móvil o en el ordenador, también sin conexión.</p>
      </div>
      <img src="${shots.inici}" style="position:absolute;left:566px;top:84px;width:760px;border-radius:18px;box-shadow:0 30px 60px #0006">
      <img class="phone" src="${shots['m-temari']}" style="position:absolute;left:1032px;top:150px;width:212px;box-shadow:0 24px 50px #0008">
      <img src="${cali}" style="position:absolute;left:370px;bottom:-6px;width:178px">
    </div>`),
    ...['inici', 'temari', 'test', 'recursos', 'fosc'].map((s) => compose(s, 1000, 625, frame(s))),
    compose('mobil', 1200, 640, `<div style="display:flex;justify-content:space-around;align-items:center;height:640px">${['m-inici', 'm-temari', 'm-test', 'm-casos'].map((s) => `<img class="phone" src="${shots[s]}" style="width:270px">`).join('')}</div>`),
  ])
} finally {
  await browser.close()
  server.kill()
}
for (const f of fs.readdirSync('docs')) console.log(f, Math.round(fs.statSync(`docs/${f}`).size / 1024), 'KB')
