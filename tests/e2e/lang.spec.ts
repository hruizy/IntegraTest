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
test('el grup en línia és bloquejat: no s’ofereix cap funció que necessiti servidor', async ({ page }) => {
  await open(page, '/estudi/classe')
  await expect(page.getByRole('heading', { name: 'Comparteix amb fitxers' })).toBeVisible()
  await expect(page.getByLabel('Codi personal')).toHaveCount(0)
  await open(page, '/fonts')
  await expect(page.getByRole('button', { name: 'Baixa i revisa' })).toHaveCount(0)
})
