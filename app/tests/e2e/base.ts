import { expect, type Page, test as base } from '@playwright/test'
import { Document, Packer, Paragraph } from 'docx'

export const ROUTES = ['/', '/estudi/temari', '/estudi/temari/it0337', '/estudi/importa', '/estudi/test', '/estudi/resultats', '/estudi/banc', '/estudi/repas', '/estudi/classe', '/practica/casos', '/practica/plantilles', '/recursos/directori', '/recursos/orienta', '/recursos/mapa', '/recursos/vigencia', '/documents/fitxers', '/documents/corrector', '/perfil', '/fonts']

/** Cada prova falla si hi ha un error de JavaScript o una petició a un tercer. */
export const test = base.extend<{ page: Page }>({
  page: async ({ page }, use) => {
    const problems: string[] = []
    page.on('pageerror', (e) => problems.push(`error: ${e.message}`))
    page.on('console', (m) => { if (m.type() === 'error') problems.push(`consola: ${m.text()}`) })
    page.on('request', (r) => { if (!/^(http:\/\/localhost|file:|data:|blob:)/.test(r.url())) problems.push(`extern: ${r.url()}`) })
    await use(page)
    expect(problems).toEqual([])
  },
})
export { expect }
export const open = async (page: Page, route = '/') => {
  await page.goto(`./#${route}`)
  await expect(page.getByRole('main')).toBeVisible()
}
export const noOverflow = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)

export function pdf(lines: string[]) {
  const stream = `BT /F1 14 Tf 60 740 Td ${lines.map((l) => `(${l}) Tj 0 -22 Td`).join(' ')} ET`
  const objects = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>', '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>', `<</Length ${stream.length}>>stream\n${stream}\nendstream`, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>']
  let out = '%PDF-1.4\n'
  const at = objects.map((o, i) => { const n = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; return n })
  const x = out.length
  out += `xref\n0 6\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}trailer<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`
  return { name: 'apunts.pdf', mimeType: 'application/pdf', buffer: Buffer.from(out, 'latin1') }
}
export const docx = async (lines: string[]) => ({
  name: 'apunts.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  buffer: await Packer.toBuffer(new Document({ sections: [{ children: lines.map((l) => new Paragraph(l)) }] })),
})
