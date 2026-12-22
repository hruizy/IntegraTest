import zipUrl from '@/assets/ca.zip?url'
import type { Issue } from '@/domain/spelling'
import { UserError } from '@/domain/text'
import type { SpellReply, SpellRequest } from './spelling.worker'
import SpellWorker from './spelling.worker?worker&inline'

let worker: Worker | null = null
let count = 0
const waiting = new Map<number, { ok: (i: Issue[][]) => void; no: (e: Error) => void }>()
const fail = () => {
  const error = new UserError('No s’ha pogut obrir el diccionari local. Torna-ho a provar.')
  for (const w of waiting.values()) w.no(error)
  waiting.clear()
  worker?.terminate()
  worker = null
}
/** Revisa els textos en segon pla. El diccionari es carrega el primer cop. */
export async function checkSpelling(texts: string[], personal: string[]): Promise<Issue[][]> {
  let zip: Uint8Array<ArrayBuffer> | undefined
  if (!worker) {
    const w = new SpellWorker()
    worker = w
    w.onerror = fail
    w.onmessage = ({ data }: MessageEvent<SpellReply>) => {
      if ('error' in data) { console.error(data.error); fail(); return }
      waiting.get(data.id)?.ok(data.issues)
      waiting.delete(data.id)
    }
    loading = fetch(zipUrl).then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b))
    const bytes = await loading.catch(() => { fail(); return undefined })
    zip = bytes
  } else await loading
  return new Promise((ok, no) => {
    const id = ++count
    waiting.set(id, { ok, no })
    if (!worker) { fail(); return }
    worker.postMessage({ id, zip, texts, personal } satisfies SpellRequest)
  })
}
let loading: Promise<Uint8Array<ArrayBuffer>> | undefined
