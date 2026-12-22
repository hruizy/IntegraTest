// Descàrrega dels sis manuals de l’IOC. El seu web no permet baixar-los des d’una altra pàgina.
// Només per a membres del grup, perquè ningú més no pugui gastar el trànsit gratuït.
import { CORS, identify, need, readBody, serve } from '../_shared/server.ts'

const url = (kind: string, code: string) => `https://ioc.xtec.cat/materials/FP/Recursos/fp_${kind}_m${code}_/web/fp_${kind}_m${code}_htmlindex/media/fp_${kind}_m${code}_material_paper.pdf`
const MANUALS: Record<string, string> = { ...Object.fromEntries(['0338', '0339', '0340', '0341', '0344'].map((c) => [c, url('iso', c)])), '0017': url('edi', '0017') }

serve(async (req) => {
  await identify(req)
  const { code } = await readBody(req, 1024)
  need(typeof code === 'string' && Object.hasOwn(MANUALS, code), 404, 'Manual desconegut.')
  const res = await fetch(MANUALS[code], { redirect: 'error', signal: AbortSignal.timeout(60000) }).catch(() => null)
  need(res?.ok && res.headers.get('content-type')?.includes('pdf') && Number(res.headers.get('content-length') || 0) <= 20 * 1024 * 1024, 502, 'L’IOC no ha retornat el manual. Obre l’enllaç i desa el PDF.')
  return new Response(res.body, { headers: { ...CORS, 'Content-Type': 'application/pdf', 'Cache-Control': 'private, no-store' } })
})
