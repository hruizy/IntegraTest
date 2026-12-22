import { randomUUID } from 'node:crypto'
import fs from 'node:fs'
import { type Browser, expect, type Page, test } from '@playwright/test'

const ADMIN = fs.readFileSync('supabase/functions/.env', 'utf8').match(/CLASSE_ADMIN_KEY=(.+)/)![1].trim()
const URL_ = 'http://localhost:4174/IntegraTest/'
async function session(browser: Browser, code: string, viewport = { width: 1280, height: 800 }) {
  const page = await (await browser.newContext({ viewport, serviceWorkers: 'block', locale: 'ca-ES' })).newPage()
  page.setDefaultTimeout(10000)
  await page.goto(`${URL_}#/estudi/classe`)
  await page.getByLabel('Codi personal').fill(code)
  await page.getByRole('button', { name: 'Entra', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Comparteix apunts' })).toBeVisible()
  return page
}
async function invite(admin: Page, name: string) {
  await admin.getByRole('button', { name: 'Accés i membres' }).click()
  await admin.getByRole('button', { name: 'Convida una persona' }).click()
  await admin.getByLabel('Nom', { exact: true }).fill(name)
  await admin.getByLabel('Nom', { exact: true }).press('Enter')
  const code = await admin.locator('p.font-mono').textContent()
  await admin.getByRole('button', { name: 'Tanca' }).last().click()
  return code!
}

test('tres sessions: comparteix, pujada interrompuda, baixa, tauler i revocació', async ({ browser }) => {
  test.setTimeout(80000)
  const id = randomUUID().slice(0, 8)
  const admin = await session(browser, ADMIN)
  const [ona, pau] = [`Ona ${id}`, `Pau ${id}`]
  const codeA = await invite(admin, ona)
  const codeB = await invite(admin, pau)
  const a = await session(browser, codeA)
  const b = await session(browser, codeB, { width: 360, height: 740 })

  // Ona importa un document i el publica; la primera pujada falla.
  await a.goto(`${URL_}#/estudi/importa?per=classe`)
  await a.locator('input[type=file]').first().setInputFiles({ name: 'apunts.txt', mimeType: 'text/plain', buffer: Buffer.from(`# Mediació ${id}\nLa mediació comunitària cerca acords ${id}.`) })
  await a.getByLabel('Títol', { exact: true }).fill(`Mediació ${id}`)
  await a.getByRole('button', { name: 'Desa al temari' }).click()
  await a.getByRole('checkbox', { name: /tinc permís/ }).check()
  await a.route('**/storage/v1/**', (r) => (r.request().method() === 'PUT' ? r.abort() : r.continue()))
  await a.getByRole('button', { name: 'Publica al grup' }).click()
  await expect(a.getByText('Pujades pendents')).toBeVisible()
  await a.unroute('**/storage/v1/**')
  await a.reload()
  await a.getByRole('button', { name: 'Torna-ho a provar' }).click()
  await expect(a.getByText('Pujades pendents')).toHaveCount(0)
  await expect(a.getByRole('region', { name: 'Biblioteca compartida' }).getByText(`Mediació ${id}`).first()).toBeVisible()

  // Pau la baixa des del mòbil i la llegeix sense connexió.
  await b.getByRole('button', { name: 'Actualitza' }).click()
  const card = b.getByRole('listitem').filter({ hasText: `Mediació ${id}` }).first()
  await expect(card.getByRole('button', { name: 'Retira' })).toHaveCount(0)
  await card.getByRole('button', { name: 'Baixa' }).click()
  await card.getByRole('link', { name: 'Obre' }).click()
  await expect(b.getByRole('main')).toContainText(`acords ${id}`)
  expect(await b.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)

  // Proposta de data: només es veu quan l’administració l’aprova.
  await a.goto(`${URL_}#/estudi/repas`)
  await a.getByRole('button', { name: 'Afegeix' }).click()
  await a.getByLabel('Títol', { exact: true }).fill(`Examen ${id}`)
  await a.getByLabel('Data', { exact: true }).fill('2027-03-01')
  await a.getByRole('button', { name: 'Desa', exact: true }).click()
  await a.getByRole('button', { name: `Opcions de «Examen ${id}»` }).click()
  await a.getByRole('menuitem', { name: 'Proposa-la al grup' }).click()
  await a.getByRole('checkbox', { name: /Tinc permís/ }).check()
  await a.getByRole('button', { name: 'Envia a revisió' }).click()
  await expect(a.getByText('En revisió').first()).toBeVisible()
  await b.goto(`${URL_}#/estudi/classe?vista=tauler`)
  await b.getByRole('button', { name: 'Actualitza' }).click()
  await expect(b.getByText(`Examen ${id}`)).toHaveCount(0)
  await admin.goto(`${URL_}#/estudi/classe?vista=tauler`)
  await admin.getByRole('button', { name: 'Actualitza' }).click()
  await admin.getByRole('listitem').filter({ hasText: `Examen ${id}` }).getByRole('button', { name: 'Aprova' }).click()
  await admin.getByRole('dialog').or(admin.getByRole('alertdialog')).getByRole('button', { name: 'Aprova' }).click()
  await expect(admin.getByRole('listitem').filter({ hasText: `Examen ${id}` }).getByText('En revisió')).toHaveCount(0)
  await b.getByRole('button', { name: 'Actualitza' }).click()
  await b.getByRole('listitem').filter({ hasText: `Examen ${id}` }).getByRole('button', { name: 'Copia a l’agenda' }).click()
  await b.goto(`${URL_}#/estudi/repas`)
  await expect(b.getByRole('main')).toContainText(`Examen ${id}`)

  // Revocació: Pau perd l’accés i conserva la còpia.
  await admin.getByRole('button', { name: 'Accés i membres' }).click()
  await admin.getByRole('button', { name: `Desactiva l’accés de ${pau}` }).click()
  await admin.getByRole('button', { name: 'Desactiva', exact: true }).last().click()
  await b.goto(`${URL_}#/estudi/classe`)
  await expect(b.getByLabel('Codi personal')).toBeVisible()
  await expect(b.getByRole('main')).toContainText(`Mediació ${id}`)
})

test('amb el servei caigut, la resta funciona i la cua es conserva', async ({ browser }) => {
  const page = await session(browser, ADMIN)
  await page.route('http://127.0.0.1:54321/**', (r) => r.abort())
  await page.getByRole('button', { name: 'Actualitza' }).click()
  await expect(page.getByText('Sense accés al grup.')).toBeVisible()
  await page.goto(`${URL_}#/estudi/test`)
  await expect(page.getByRole('heading', { name: 'Crea un test' })).toBeVisible()
  await page.goto(`${URL_}#/estudi/classe`)
  await expect(page.getByRole('button', { name: 'Comparteix apunts' })).toBeVisible()
})

test('baixa un manual de l’IOC', async ({ browser }) => {
  test.skip(!process.env.IOC, 'Fa servir el web de l’IOC: IOC=1')
  test.setTimeout(80000)
  const page = await session(browser, ADMIN)
  await page.goto(`${URL_}#/fonts`)
  await page.getByRole('button', { name: 'Baixa i revisa' }).last().click()
  await page.getByRole('dialog').or(page.getByRole('alertdialog')).getByRole('button', { name: 'Baixa’l' }).click()
  await expect(page.getByRole('heading', { name: 'Revisa el text extret' })).toBeVisible({ timeout: 60000 })
})
