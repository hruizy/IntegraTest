// Consulta mínima a la base per mantenir actiu el projecte gratuït. La crida cron-job.org.
// És pública, no rep paràmetres i no retorna cap dada.
import { admin } from '../_shared/server.ts'

Deno.serve(async (req) => {
  const headers = { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain' }
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response(null, { status: 405, headers })
  const { error } = await admin.from('member').select('id').limit(1)
  if (error) console.error(error)
  return new Response(error ? 'error' : 'ok', { status: error ? 503 : 200, headers })
})
