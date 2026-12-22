import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { expect, open, pdf, test } from './base'

test('la web instal·lada s’obre sense connexió', async ({ page, context }) => {
  await open(page)
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 }).or(page.getByRole('heading').first()).first()).toBeVisible()
  await open(page, '/documents/corrector')
  await page.getByRole('main').locator('textarea').fill('Una frasse.')
  await page.getByRole('button', { name: 'Revisa el text' }).click()
  await expect(page.getByRole('button', { name: /^frase/ }).first()).toBeVisible({ timeout: 20000 })
})

test('el fitxer únic funciona des de file:// i llegeix PDF', async ({ page, context }) => {
  await context.setOffline(true)
  await page.goto(`${pathToFileURL(path.resolve('dist-portable/IntegraTest.html'))}#/estudi/importa`)
  await page.locator('input[type=file]').first().setInputFiles(pdf(['La paraula clau es xerinola']))
  await expect(page.locator('textarea').first()).toHaveValue(/xerinola/)
  await page.goto(`${pathToFileURL(path.resolve('dist-portable/IntegraTest.html'))}#/documents/corrector`)
  await page.getByRole('main').locator('textarea').fill('Una frasse.')
  await page.getByRole('button', { name: 'Revisa el text' }).click()
  await expect(page.getByRole('button', { name: /^frase/ }).first()).toBeVisible({ timeout: 20000 })
})
