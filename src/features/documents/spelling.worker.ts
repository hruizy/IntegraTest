import { analyseText, type Issue, loadCatalan } from '@/domain/spelling'

let words: Set<string> | undefined
export interface SpellRequest { id: number; zip?: Uint8Array<ArrayBuffer>; texts: string[]; personal: string[] }
export type SpellReply = { id: number; issues: Issue[][] } | { id: number; error: string }

self.onmessage = ({ data: { id, zip, texts, personal } }: MessageEvent<SpellRequest>) => {
  try {
    if (zip) words = loadCatalan(zip)
    if (!words) throw Error('Diccionari no carregat')
    const dictionary = words
    const reply: SpellReply = { id, issues: texts.map((t) => analyseText(t, dictionary, personal)) }
    self.postMessage(reply)
  } catch (e) {
    self.postMessage({ id, error: String(e) } satisfies SpellReply)
  }
}
