import { AxeBuilder } from '@axe-core/playwright'
import { expect, noOverflow, open, ROUTES, test } from './base'

// Cada prova recorre unes quantes pàgines amb la mateixa sessió: arrencar l’aplicació és el més lent.
const SIZE = 5
for (const scheme of ['light', 'dark'] as const)
  for (let i = 0; i < ROUTES.length; i += SIZE)
    test(`accessibilitat ${i / SIZE + 1} · ${scheme}`, async ({ page }) => {
      test.setTimeout(60000)
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
      for (const route of ROUTES.slice(i, i + SIZE)) {
        await open(page, route)
        await expect(page.locator('h1').first(), route).toBeVisible()
        await noOverflow(page)
        const { violations } = await new AxeBuilder({ page }).analyze()
        expect.soft(violations.map((v) => `${route} · ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.html.slice(0, 160)).join(' | ')}`)).toEqual([])
      }
    })
