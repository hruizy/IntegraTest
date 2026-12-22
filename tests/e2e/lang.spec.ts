import { expect, noOverflow, open, ROUTES, test } from './base'

test('en castellà, sense desbordaments i conservant l’idioma', async ({ page }) => {
  await open(page, '/perfil')
  await page.getByText('Castellano').click()
  await expect(page.getByRole('heading', { name: 'Perfil y datos' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'es')
  await page.reload()
  for (const route of ROUTES) {
    await open(page, route)
    await expect(page.locator('h1').first(), route).toBeVisible()
    await noOverflow(page)
  }
})
test('el grup classe funciona amb fitxers i enllaça l’aplicació', async ({ page }) => {
  await open(page, '/estudi/classe')
  await expect(page.getByRole('heading', { name: 'Comparteix amb fitxers' })).toBeVisible()
  await page.getByRole('button', { name: 'Enllaç i QR' }).click()
  await expect(page.getByAltText('Codi QR amb l’enllaç de l’aplicació')).toBeVisible()
})
