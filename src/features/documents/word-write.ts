import type { JSONContent } from '@tiptap/react'
import {
  AlignmentType, BorderStyle, Document, ExternalHyperlink, HeadingLevel, ImageRun, LevelFormat, Packer, Paragraph, type ParagraphChild, Table, TableCell, TableRow, TextRun, WidthType,
} from 'docx'
import { loadImage } from './images'

const ALIGN = { left: AlignmentType.LEFT, center: AlignmentType.CENTER, right: AlignmentType.RIGHT, justify: AlignmentType.JUSTIFIED } as const
const HEADING = [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3]
const clean = (s: string) => s.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '')
type Block = Paragraph | Table
interface ListContext { reference: 'vinyetes' | 'numeros'; level: number; instance: number }

/** Crea un DOCX a partir del document de l’editor, amb llistes, taules i imatges reals. */
export async function writeWord(root: JSONContent): Promise<Blob> {
  const images = new Map<string, { data: Uint8Array<ArrayBuffer>; type: 'png' | 'jpg'; w: number; h: number }>()
  const collect = async (n: JSONContent): Promise<void> => {
    const src = n.type === 'image' && (n.attrs?.src as string)
    if (src && !images.has(src)) {
      const img = await loadImage(src)
      let url = src
      if (src.startsWith('data:image/webp')) {
        const c = document.createElement('canvas')
        c.width = img.naturalWidth
        c.height = img.naturalHeight
        c.getContext('2d')?.drawImage(img, 0, 0)
        url = c.toDataURL('image/png')
      }
      images.set(src, { data: Uint8Array.from(atob(url.split(',')[1]), (x) => x.charCodeAt(0)), type: url.startsWith('data:image/jpeg') ? 'jpg' : 'png', w: img.naturalWidth, h: img.naturalHeight })
    }
    for (const c of n.content || []) await collect(c)
  }
  await collect(root)

  const runs = (nodes: JSONContent[] = []): ParagraphChild[] => nodes.flatMap((n): ParagraphChild[] => {
    if (n.type === 'hardBreak') return [new TextRun({ break: 1 })]
    if (n.type === 'image') {
      const img = images.get(n.attrs?.src)
      if (!img) return []
      const wanted = Number(n.attrs?.width) || img.w
      const ratio = Math.min(1, 570 / wanted, 800 / ((wanted * img.h) / img.w)) * (wanted / img.w)
      const alt = { name: 'Imatge', title: '', description: n.attrs?.alt || '' }
      return [new ImageRun({ type: img.type, data: img.data, transformation: { width: Math.round(img.w * ratio), height: Math.round(img.h * ratio) }, altText: alt })]
    }
    if (n.type !== 'text') return []
    const mark = (k: string) => n.marks?.find((m) => m.type === k)
    const link = mark('link')
    const size = Number.parseFloat(mark('textStyle')?.attrs?.fontSize)
    const run = new TextRun({
      text: clean(n.text || ''), bold: !!mark('bold'), italics: !!mark('italic'), strike: !!mark('strike'),
      ...(mark('underline') || link ? { underline: {} } : {}), ...(link ? { color: '006554' } : {}), ...(size ? { size: Math.round(size * 2) } : {}),
    })
    return link ? [new ExternalHyperlink({ link: link.attrs?.href, children: [run] })] : [run]
  })
  let instance = 0
  const blocks = (nodes: JSONContent[] = [], list?: ListContext): Block[] => nodes.flatMap((n, i): Block[] => {
    const common = { alignment: ALIGN[n.attrs?.textAlign as keyof typeof ALIGN], children: runs(n.content) }
    switch (n.type) {
      case 'heading': return [new Paragraph({ ...common, heading: HEADING[(n.attrs?.level || 1) - 1], spacing: { before: 240, after: 120 } })]
      case 'paragraph': return [new Paragraph({ ...common, spacing: { after: list ? 60 : 120 }, ...(list ? (i === 0 ? { numbering: list } : { indent: { left: 720 * (list.level + 1) } }) : {}) })]
      case 'bulletList': case 'orderedList': {
        const ctx: ListContext = { reference: n.type === 'bulletList' ? 'vinyetes' : 'numeros', level: list ? Math.min(8, list.level + 1) : 0, instance: ++instance }
        return (n.content || []).flatMap((li) => blocks(li.content, ctx))
      }
      case 'image': return [new Paragraph({ children: runs([n]) })]
      case 'blockquote': return blocks(n.content, list)
      case 'codeBlock': return [new Paragraph({ children: [new TextRun({ text: clean((n.content || []).map((c) => c.text).join('')), font: 'Consolas' })] })]
      case 'horizontalRule': return [new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: '91A69E' } } })]
      case 'table': return [new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: (n.content || []).map((tr) => new TableRow({
          children: (tr.content || []).map((td) => new TableCell({
            columnSpan: td.attrs?.colspan || 1, rowSpan: td.attrs?.rowspan || 1, margins: { top: 80, bottom: 80, left: 100, right: 100 },
            ...(td.type === 'tableHeader' ? { shading: { fill: 'EEF4EF' } } : {}), children: blocks(td.content),
          })),
        })),
      }), new Paragraph({})]
      default: return []
    }
  })
  const levels = (bullet: boolean) => Array.from({ length: 9 }, (_, level) => ({
    level, format: bullet ? LevelFormat.BULLET : LevelFormat.DECIMAL, text: bullet ? ['•', '◦', '▪'][level % 3] : `%${level + 1}.`, alignment: AlignmentType.LEFT,
    style: { paragraph: { indent: { left: 720 * (level + 1), hanging: 360 } } },
  }))
  const heading = (pt: number) => ({ run: { size: pt * 2, bold: true, color: '17332E' } })
  return Packer.toBlob(new Document({
    creator: 'IntegraTest',
    styles: { default: { document: { run: { font: 'Calibri', size: 24 } }, heading1: heading(20), heading2: heading(16), heading3: heading(14) } },
    numbering: { config: [{ reference: 'vinyetes', levels: levels(true) }, { reference: 'numeros', levels: levels(false) }] },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 } } }, children: blocks(root.content) }],
  }))
}
