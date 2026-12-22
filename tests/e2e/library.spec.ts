import { docx, expect, noOverflow, open, pdf, test } from './base'

for (const kind of ['pdf', 'docx'] as const) {
  test(`importa un ${kind}, el desa i el troba amb el cercador`, async ({ page }) => {
    await open(page, '/estudi/importa')
    const lines = ['Apunts de mediacio comunitaria', 'La paraula clau es xerinola']
    await page.locator('input[type=file]').first().setInputFiles(kind === 'pdf' ? pdf(lines) : await docx(lines))
    await expect(page.getByRole('heading', { name: 'Revisa el text extret' })).toBeVisible()
    await expect(page.locator('textarea').first()).toHaveValue(/xerinola/)
    await noOverflow(page)
    await page.getByRole('button', { name: 'Desa al temari' }).click()
    await expect(page).toHaveURL(/temari/)
    await page.keyboard.press('Control+k')
    await page.getByRole('combobox').fill('xerinola')
    await page.getByRole('option').first().click()
    await expect(page.getByRole('main')).toContainText('xerinola')
  })
}
test('còpia completa i restauració', async ({ page }) => {
  await open(page, '/perfil')
  const wait = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Fes una còpia completa' }).click()
  const file = await wait
  expect(file.suggestedFilename()).toMatch(/\.zip$/)
  await page.locator('input[type=file]').setInputFiles(await file.path().then(async (p) => ({ name: 'copia.zip', mimeType: 'application/zip', buffer: await (await import('node:fs/promises')).readFile(p) })))
  await expect(page.getByRole('main').getByText('· restaurat').first()).toBeVisible()
})
