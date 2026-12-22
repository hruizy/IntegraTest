import { expect, noOverflow, open, test } from './base'

test('completa un cas i en crea l’informe', async ({ page }) => {
  await open(page, '/practica/casos')
  await page.getByRole('button', { name: 'Comença el cas' }).first().click()
  const next = page.getByRole('button', { name: 'Continua' })
  for (let step = 0; step < 5; step++) {
    await expect(page.locator('[aria-current=step]')).toContainText(`${step + 1}.`)
    const options = page.getByRole('group', { name: 'Actuacions' }).getByRole('button')
    if (await options.count()) await options.first().click()
    for (const a of await page.getByRole('main').locator('textarea').all()) await a.fill('Text de prova')
    await expect(next).toBeEnabled()
    await noOverflow(page)
    await next.click()
  }
  await page.getByRole('button', { name: 'Crea l’informe' }).click()
  await expect(page).toHaveURL(/documents\/nota\//)
  await expect(page.locator('.ProseMirror')).toContainText('Text de prova')
})

test('cerca un recurs, el selecciona i n’obre la fitxa', async ({ page }) => {
  await open(page, '/recursos/directori')
  await page.getByRole('main').getByRole('searchbox').fill('lloguer')
  await expect(page.getByText(/\d+ resultats/).first()).not.toHaveText('168 resultats')
  await expect(page).not.toHaveURL(/lloguer/)
  await page.getByRole('button', { name: /Selecciona/ }).first().click()
  await page.getByRole('button', { name: 'Obre la fitxa' }).first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await noOverflow(page)
})

test('orienta una situació i reconeix una urgència', async ({ page }) => {
  await open(page, '/recursos/orienta')
  await page.getByRole('main').locator('textarea').fill('Una mare de Blanes amb dos fills no pot pagar el lloguer i té por que el desnonin.')
  await page.getByRole('button', { name: 'Continua' }).click()
  await expect(page.getByRole('main')).toContainText('Blanes')
  await expect(page).not.toHaveURL(/lloguer/)
  await noOverflow(page)
})
