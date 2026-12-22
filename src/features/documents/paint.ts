import { getStroke } from 'perfect-freehand'
import type { Drawing, Shape } from '@/data/db'
import { UserError } from '@/domain/text'
import { loadImage } from './images'

export const W = 1200
export const H = 800
export type Assets = Map<string, HTMLImageElement>
export const TEXT_FONT = 'system-ui'
export const bounds = (o: Shape) => ({ x: Math.min(o.x, o.x + o.w), y: Math.min(o.y, o.y + o.h), w: Math.abs(o.w), h: Math.abs(o.h) })

function freehand(ctx: CanvasRenderingContext2D, points: [number, number][], size: number) {
  const outline = getStroke(points, { size, thinning: 0.35, smoothing: 0.5, streamline: 0.4 })
  if (!outline.length) return
  ctx.moveTo(outline[0][0], outline[0][1])
  outline.forEach(([x, y], i) => {
    const [a, b] = outline[(i + 1) % outline.length]
    ctx.quadraticCurveTo(x, y, (x + a) / 2, (y + b) / 2)
  })
  ctx.fill()
}
/** Pinta un element amb l’origen a (0, 0). El fan servir el llenç i l’exportació. */
export function paintShape(ctx: CanvasRenderingContext2D, o: Shape, assets: Assets) {
  const { w, h, kind } = o
  const width = o.width || 1
  ctx.strokeStyle = ctx.fillStyle = kind === 'erase' ? 'white' : o.color || '#006554'
  ctx.lineWidth = width
  ctx.lineJoin = ctx.lineCap = 'round'
  ctx.beginPath()
  if (kind === 'image') {
    const img = o.src && assets.get(o.src)
    if (img) ctx.drawImage(img, 0, 0, w, h)
  } else if (kind === 'pen') freehand(ctx, o.points || [], width * 1.25)
  else if (kind === 'erase') {
    const [start, ...rest] = o.points || []
    if (!start) return
    ctx.moveTo(...start)
    for (const p of rest) ctx.lineTo(...p)
    if (!rest.length) ctx.lineTo(start[0] + 0.1, start[1])
    ctx.stroke()
  } else if (kind === 'rect') ctx.strokeRect(0, 0, w, h)
  else if (kind === 'ellipse') { ctx.ellipse(w / 2, h / 2, Math.abs(w / 2), Math.abs(h / 2), 0, 0, Math.PI * 2); ctx.stroke() }
  else if (kind === 'text') {
    const lines = (o.text || '').split('\n')
    const step = h / lines.length
    ctx.font = `600 ${Math.max(1, step * 0.8)}px ${TEXT_FONT}`
    ctx.textBaseline = 'top'
    lines.forEach((s, i) => { ctx.fillText(s, 0, i * step, w) })
  } else {
    ctx.moveTo(0, 0)
    ctx.lineTo(w, h)
    if (kind === 'arrow') {
      const a = Math.atan2(h, w)
      const len = Math.min(Math.hypot(w, h) * 0.55, 20 + width * 2)
      for (const d of [-0.5, 0.5]) { ctx.moveTo(w, h); ctx.lineTo(w - Math.cos(a + d) * len, h - Math.sin(a + d) * len) }
    }
    ctx.stroke()
  }
}
export async function loadAssets(objects: Shape[], assets: Assets = new Map()) {
  for (const o of objects) if (o.kind === 'image' && o.src && !assets.has(o.src)) assets.set(o.src, await loadImage(o.src))
  return assets
}
async function render({ objects }: Pick<Drawing, 'objects'>, scale: number) {
  const assets = await loadAssets(objects)
  const canvas = document.createElement('canvas')
  canvas.width = W * scale
  canvas.height = H * scale
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.scale(scale, scale)
  for (const o of objects) { ctx.save(); ctx.translate(o.x, o.y); paintShape(ctx, o, assets); ctx.restore() }
  return canvas
}
export const drawingPng = async (d: Pick<Drawing, 'objects'>, scale = 1) => (await render(d, scale)).toDataURL('image/png')
export const drawingBlob = async (d: Pick<Drawing, 'objects'>) => {
  const canvas = await render(d, 1)
  return new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new UserError('No s’ha pogut crear la imatge.'))), 'image/png'))
}
