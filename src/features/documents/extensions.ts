import { Extension } from '@tiptap/core'
import { Image } from '@tiptap/extension-image'
import { TableKit } from '@tiptap/extension-table'
import { TextAlign } from '@tiptap/extension-text-align'
import { FontSize, TextStyle } from '@tiptap/extension-text-style'
import { Placeholder } from '@tiptap/extensions'
import type { Node } from '@tiptap/pm/model'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import StarterKit from '@tiptap/starter-kit'
import type { Issue } from '@/domain/spelling'
import { RASTER, safeLink } from '@/domain/text'

export interface Mark extends Issue { from: number; to: number }
export const spellKey = new PluginKey<DecorationSet>('spelling')

/** Subratlla els avisos. Les posicions segueixen els canvis del text. */
const Spelling = Extension.create({
  name: 'spelling',
  addProseMirrorPlugins: () => [new Plugin<DecorationSet>({
    key: spellKey,
    state: {
      init: () => DecorationSet.empty,
      apply: (tr, old) => {
        const marks = tr.getMeta(spellKey) as Mark[] | undefined
        return marks ? DecorationSet.create(tr.doc, marks.map((m) => Decoration.inline(m.from, m.to, { class: 'spell' }, { issue: m, inclusiveStart: false, inclusiveEnd: false }))) : old.map(tr.mapping, tr.doc)
      },
    },
    props: { decorations: (state) => spellKey.getState(state) },
  })],
})
/** Text de cada bloc, amb un caràcter per posició, per localitzar coincidències. */
export function textBlocks(doc: Node) {
  const out: { from: number; text: string }[] = []
  doc.descendants((n, pos) => {
    if (!n.isTextblock) return true
    out.push({ from: pos + 1, text: n.textBetween(0, n.content.size, undefined, '￼') })
    return false
  })
  return out
}

export const extensions = (placeholder = '') => [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    link: { openOnClick: false, autolink: false, isAllowedUri: (url) => safeLink(url), HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' } },
  }),
  TextStyle, FontSize, TextAlign.configure({ types: ['heading', 'paragraph'] }), TableKit.configure({ table: { resizable: false } }),
  Image.configure({ inline: true, allowBase64: true }), Placeholder.configure({ placeholder }), Spelling,
]

const SIZES = ['', '8pt', '10pt', '12pt', '14pt', '18pt', '24pt', '36pt']
/** Adapta l’HTML de la versió 2 i descarta imatges que no siguin locals. */
export function cleanHtml(html: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  for (const el of doc.querySelectorAll('font')) {
    const span = doc.createElement('span')
    if (SIZES[Number(el.getAttribute('size'))]) span.style.fontSize = SIZES[Number(el.getAttribute('size'))]
    span.append(...el.childNodes)
    el.replaceWith(span)
  }
  for (const el of doc.querySelectorAll<HTMLElement>('[align]')) el.style.textAlign = el.getAttribute('align') || ''
  for (const el of doc.querySelectorAll('img')) if (!RASTER.test(el.getAttribute('src') || '')) el.remove()
  for (const el of doc.querySelectorAll('p,td,th,h1,h2,h3')) if (el.childNodes.length === 1 && el.firstChild?.nodeName === 'BR') el.firstChild.remove()
  return doc.body.innerHTML
}
