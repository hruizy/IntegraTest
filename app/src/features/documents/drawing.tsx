import { Link, useParams } from '@tanstack/react-router'
import type Konva from 'konva'
import {
  ArrowLeft, ArrowUpRight, BookPlus, Circle, EllipsisVertical, Eraser, FilePlus2, Hand, ImageDown, ImagePlus, type LucideIcon, Maximize, Minus, MousePointer2, Pencil, Redo2, Share2, Square, Trash2, Type, Undo2, ZoomIn, ZoomOut,
} from 'lucide-react'
import { type KeyboardEvent, memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Layer, Rect, Shape as KShape, Stage, Transformer } from 'react-konva'
import { toast } from 'sonner'
import { useAutosave } from '@/app/autosave'
import { attempt, download } from '@/app/lib'
import { useGo } from '@/app/param'
import { useOne, useRows, useStudy } from '@/app/study'
import { SaveStatus } from '@/components/save-status'
import { Button, cn, Empty, Field, Input, Select, Textarea } from '@/components/ui/core'
import { Dialog } from '@/components/ui/dialog'
import { Menu } from '@/components/ui/menu'
import { db, type Drawing, type Shape, type ShapeKind } from '@/data/db'
import { check, fileName } from '@/domain/text'
import { readPicture } from './images'
import { type Assets, bounds, drawingBlob, drawingPng, H, loadAssets, paintShape, TEXT_FONT, W } from './paint'
import { remoteReady } from '../classroom/remote'
import { copyToLibrary, createNote } from './store'

type Mode = Exclude<ShapeKind, 'image'> | 'select' | 'pan'
const MODES: [Mode, LucideIcon, string][] = [
  ['select', MousePointer2, 'Selecciona'], ['pen', Pencil, 'Llapis'], ['erase', Eraser, 'Goma'], ['line', Minus, 'Línia'], ['arrow', ArrowUpRight, 'Fletxa'],
  ['rect', Square, 'Rectangle'], ['ellipse', Circle, 'Cercle'], ['text', Type, 'Text'], ['pan', Hand, 'Mou el llenç'],
]
const NAMES: Record<ShapeKind, string> = { pen: 'Llapis', erase: 'Goma', line: 'Línia', arrow: 'Fletxa', rect: 'Rectangle', ellipse: 'Cercle', text: 'Text', image: 'Imatge' }
const COLORS = ['#17332e', '#006554', '#c4532c', '#be334a', '#1742cc', '#8a6100']

export default function DrawingPage() {
  const { t } = useTranslation()
  const { id } = useParams({ strict: false }) as { id: string }
  const d = useOne('drawings', id)
  if (d === undefined) return null
  if (!d) return <Empty title={t('Aquest dibuix ja no hi és')} action={<Button asChild><Link to="/documents/fitxers">{t('Els meus fitxers')}</Link></Button>} />
  return <Canvas key={d.id} initial={d} />
}

const Item = memo(function Item({ o, index, assets, selectable, onSelect, onChange, onEdit }: {
  o: Shape; index: number; assets: Assets; selectable: boolean; onSelect: (i: number) => void; onChange: (i: number, o: Shape) => void; onEdit: (i: number) => void
}) {
  const b = bounds(o)
  const w = Math.max(b.w, 1)
  const h = Math.max(b.h, 1)
  return (
    <KShape id={`o${index}`} x={b.x} y={b.y} width={w} height={h} listening={selectable} draggable={selectable}
      sceneFunc={(ctx) => { const c = ctx._context; c.save(); c.translate(o.x - b.x, o.y - b.y); paintShape(c, o, assets); c.restore() }}
      hitFunc={(ctx, shape) => {
        ctx.beginPath()
        if (['line', 'arrow', 'pen', 'erase'].includes(o.kind)) {
          const pts: [number, number][] = o.points || [[0, 0], [o.w, o.h]]
          pts.forEach(([x, y], i) => { if (i) ctx.lineTo(x + o.x - b.x, y + o.y - b.y); else ctx.moveTo(x + o.x - b.x, y + o.y - b.y) })
          if (pts.length === 1) ctx.lineTo(pts[0][0] + o.x - b.x + 1, pts[0][1] + o.y - b.y)
          ctx.setAttr('strokeStyle', shape.colorKey)
          ctx.setAttr('lineWidth', (o.width || 1) + 18)
          ctx.stroke()
        } else { ctx.rect(0, 0, w, h); ctx.setAttr('fillStyle', shape.colorKey); ctx.fill() }
      }}
      onPointerDown={() => onSelect(index)} onDblClick={() => o.kind === 'text' && onEdit(index)} onDblTap={() => o.kind === 'text' && onEdit(index)}
      onDragEnd={(e) => onChange(index, { ...o, x: o.x + e.target.x() - b.x, y: o.y + e.target.y() - b.y })}
      onTransformEnd={(e) => {
        const n = e.target
        const sx = n.scaleX()
        const sy = n.scaleY()
        const nx = n.x()
        const ny = n.y()
        n.scale({ x: 1, y: 1 })
        const next = { ...o, w: o.w * sx, h: o.h * sy, x: nx + (o.x - b.x) * sx, y: ny + (o.y - b.y) * sy }
        if (o.points) next.points = o.points.map(([x, y]) => [x * sx, y * sy])
        onChange(index, next)
      }} />
  )
})

/** Ajusta l’origen d’un traç perquè els punts comencin a (0, 0). */
function settle(o: Shape): Shape {
  if (!o.points) return o
  const xs = o.points.map((p) => p[0])
  const ys = o.points.map((p) => p[1])
  const l = Math.min(...xs)
  const t = Math.min(...ys)
  return { ...o, x: o.x + l, y: o.y + t, w: Math.max(...xs) - l, h: Math.max(...ys) - t, points: o.points.map(([x, y]) => [x - l, y - t]) }
}

function Canvas({ initial }: { initial: Drawing }) {
  const { t } = useTranslation()
  const study = useStudy()
  const { pid } = study
  const go = useGo()
  const notes = useRows('notes')
  const [title, setTitle] = useState(initial.title)
  const [objects, setObjects] = useState(initial.objects)
  const [back, setBack] = useState<Shape[][]>([])
  const [forward, setForward] = useState<Shape[][]>([])
  const [selected, setSelected] = useState(-1)
  const [mode, setMode] = useState<Mode>(initial.objects.length ? 'select' : 'pen')
  const [color, setColor] = useState('#006554')
  const [width, setWidth] = useState(5)
  const [draft, setDraft] = useState<Shape | null>(null)
  const [textBox, setTextBox] = useState<{ x: number; y: number; index: number } | null>(null)
  const [dialog, setDialog] = useState<'note' | 'copy' | 'share' | null>(null)
  const [assets, setAssets] = useState<Assets>(new Map())
  const [view, setView] = useState({ zoom: 1, x: 0, y: 0 })
  const [size, setSize] = useState({ w: 300, h: 200 })
  const box = useRef<HTMLDivElement>(null)
  const stage = useRef<Konva.Stage>(null)
  const transformer = useRef<Konva.Transformer>(null)
  const picture = useRef<HTMLInputElement>(null)
  const pinch = useRef<{ dist: number; x: number; y: number } | null>(null)
  const { state, change, flush } = useAutosave<Partial<Drawing>>(async (v) => { check(await db.drawings.update([pid, initial.id], { ...v, updated: Date.now() }), 'Aquest dibuix ja no hi és') })
  const current = useRef({ title: initial.title, objects })
  const persist = (patch: Partial<Drawing>) => { current.current = { ...current.current, ...patch }; change({ ...current.current }) }

  const commit = (next: Shape[], select = -1) => {
    const previous = current.current.objects
    setBack((b) => [...b.slice(-59), previous])
    setForward([])
    setObjects(next)
    setSelected(select)
    persist({ objects: next })
  }
  const commitRef = useRef(commit)
  commitRef.current = commit
  const step = (from: Shape[][], setFrom: typeof setBack, setTo: typeof setBack) => {
    const next = from.at(-1)
    if (!next) return
    const previous = current.current.objects
    setFrom(from.slice(0, -1))
    setTo((x) => [...x, previous])
    setObjects(next)
    setSelected(-1)
    persist({ objects: next })
  }
  const undo = () => step(back, setBack, setForward)
  const redo = () => step(forward, setForward, setBack)
  const undoRef = useRef(undo)
  undoRef.current = undo
  const replaceAt = useCallback((i: number, o: Shape) => commitRef.current(current.current.objects.map((x, j) => (j === i ? o : x)), i), [])
  const edit = useCallback((i: number) => { const o = current.current.objects[i]; setTextBox({ x: o.x, y: o.y, index: i }) }, [])
  const active = objects[selected] as Shape | undefined
  const removeSelected = () => { if (active) commit(objects.filter((_, i) => i !== selected)) }
  const style = (patch: Partial<Shape>) => { if (active && active.kind !== 'image') replaceAt(selected, { ...active, ...patch }) }

  useEffect(() => { let on = true; void attempt(() => loadAssets(objects, new Map(assets)).then((m) => { if (on && m.size !== assets.size) setAssets(m) })); return () => { on = false } }, [objects, assets])
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const o = new ResizeObserver(measure)
    o.observe(el)
    return () => o.disconnect()
  }, [])
  // biome-ignore lint/correctness/useExhaustiveDependencies: el node canvia quan canvien els objectes
  useEffect(() => {
    const node = mode === 'select' && selected >= 0 ? stage.current?.findOne(`#o${selected}`) : null
    transformer.current?.nodes(node ? [node] : [])
  }, [selected, mode, objects])

  const base = Math.min(size.w / W, size.h / H)
  const scale = base * view.zoom
  const origin = { x: view.x + Math.max(0, (size.w - W * scale) / 2), y: view.y + Math.max(0, (size.h - H * scale) / 2) }
  const limit = (zoom: number, x: number, y: number) => {
    const z = Math.max(1, Math.min(6, zoom))
    const s = base * z
    return { zoom: z, x: Math.min(0, Math.max(Math.min(0, size.w - W * s), x)), y: Math.min(0, Math.max(Math.min(0, size.h - H * s), y)) }
  }
  const zoomBy = (f: number, cx = size.w / 2, cy = size.h / 2) => setView((v) => { const z = Math.max(1, Math.min(6, v.zoom * f)); const k = z / v.zoom; return limit(z, cx - (cx - v.x) * k, cy - (cy - v.y) * k) })
  const point = (): [number, number] => {
    const p = stage.current?.getPointerPosition() || { x: 0, y: 0 }
    return [Math.max(0, Math.min(W, Math.round((p.x - origin.x) / scale))), Math.max(0, Math.min(H, Math.round((p.y - origin.y) / scale)))]
  }
  const start = (e: Konva.KonvaEventObject<PointerEvent>) => {
    if (!e.evt.isPrimary) { setDraft(null); return }
    if (e.evt.button > 0) return
    if (mode === 'select') { if (e.target === e.target.getStage() || e.target.name() === 'fons') setSelected(-1); return }
    if (mode === 'pan') { pinch.current = { dist: 0, x: e.evt.clientX, y: e.evt.clientY }; return }
    const [x, y] = point()
    if (mode === 'text') { e.evt.preventDefault(); setTextBox({ x, y, index: -1 }); return }
    setDraft({ kind: mode, x, y, w: 0, h: 0, color, width, ...(mode === 'pen' || mode === 'erase' ? { points: [[0, 0]] } : {}) })
  }
  const move = (e: Konva.KonvaEventObject<PointerEvent>) => {
    if (mode === 'pan' && pinch.current && e.evt.isPrimary) {
      const { x, y } = pinch.current
      pinch.current = { dist: 0, x: e.evt.clientX, y: e.evt.clientY }
      setView((v) => limit(v.zoom, v.x + e.evt.clientX - x, v.y + e.evt.clientY - y))
      return
    }
    if (!draft || !e.evt.isPrimary) return
    const [x, y] = point()
    const dx = x - draft.x
    const dy = y - draft.y
    if (draft.points) {
      const last = draft.points[draft.points.length - 1]
      if (Math.hypot(last[0] - dx, last[1] - dy) >= 2) setDraft({ ...draft, points: [...draft.points, [dx, dy]] })
    } else if (draft.kind === 'ellipse') { const d = Math.min(Math.abs(dx), Math.abs(dy)); setDraft({ ...draft, w: Math.sign(dx) * d, h: Math.sign(dy) * d }) } else setDraft({ ...draft, w: dx, h: dy })
  }
  const stop = () => {
    if (mode === 'pan') pinch.current = null
    if (!draft) return
    setDraft(null)
    if (!draft.points && Math.hypot(draft.w, draft.h) < 4) return
    commit([...objects, settle(draft)])
  }
  const touch = (e: Konva.KonvaEventObject<TouchEvent>) => {
    const [a, b] = e.evt.touches
    if (!a || !b) return
    e.evt.preventDefault()
    setDraft(null)
    const r = box.current?.getBoundingClientRect() || { left: 0, top: 0 }
    const x = (a.clientX + b.clientX) / 2 - r.left
    const y = (a.clientY + b.clientY) / 2 - r.top
    const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
    const old = pinch.current
    pinch.current = { dist, x, y }
    if (old?.dist) { zoomBy(dist / old.dist, x, y); setView((v) => limit(v.zoom, v.x + x - old.x, v.y + y - old.y)) }
  }
  const onKey = (e: KeyboardEvent) => {
    const key = e.key.toLowerCase()
    if ((e.ctrlKey || e.metaKey) && key === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return }
    if ((e.ctrlKey || e.metaKey) && key === 'y') { e.preventDefault(); redo(); return }
    if (e.key === 'Escape') { setSelected(-1); return }
    if (!active) return
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); removeSelected(); return }
    if (e.key === 'Enter' && active.kind === 'text') { e.preventDefault(); edit(selected); return }
    const n = e.shiftKey ? 10 : 1
    const delta = ({ ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] } as Record<string, [number, number]>)[e.key]
    if (!delta) return
    e.preventDefault()
    replaceAt(selected, { ...active, x: active.x + delta[0], y: active.y + delta[1] })
  }
  const importPicture = (file: File) => attempt(async () => {
    const { src, w, h } = await readPicture(file)
    const fit = Math.min(W / w, H / h)
    setAssets(await loadAssets([{ kind: 'image', src } as Shape], new Map(assets)))
    commit([{ kind: 'image', src, w: w * fit, h: h * fit, x: (W - w * fit) / 2, y: (H - h * fit) / 2 }, ...objects], 0)
    setMode('select')
    toast(t('Imatge al fons. Tria el llapis per dibuixar-hi a sobre.'))
  })
  const placeText = (text: string, px: number) => attempt(() => {
    if (!textBox) return
    check(text.trim() && px >= 10 && px <= 180, 'Escriu el text i tria una mida de 10 a 180.')
    const lines = text.trimEnd().split('\n')
    const ctx = document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D
    ctx.font = `600 ${px}px ${TEXT_FONT}`
    const w = Math.min(W, Math.max(20, ...lines.map((l) => ctx.measureText(l).width + 5)))
    const h = Math.min(H, lines.length * px * 1.25)
    const old = objects[textBox.index]
    const o: Shape = { kind: 'text', x: Math.min(textBox.x, W - w), y: Math.min(textBox.y, H - h), w, h, color: old?.color || color, width: 1, text: lines.join('\n') }
    commit(old ? objects.map((x, i) => (i === textBox.index ? o : x)) : [...objects, o], old ? textBox.index : objects.length)
    setMode('select')
    setTextBox(null)
  })
  const insertInto = (id: string) => attempt(async () => {
    await flush()
    const image = `<p><img src="${await drawingPng({ objects })}" alt="${title.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)}"></p><p></p>`
    const note = notes?.find((n) => n.id === id)
    if (note) await db.notes.update([pid, id], { html: note.html + image, updated: Date.now() })
    go(`/documents/nota/${note ? id : await createNote(pid, title, image)}`)
  })
  const tool = (key: string, Icon: LucideIcon, label: string, run: () => void, opts: { on?: boolean; disabled?: boolean } = {}) => (
    <button key={key} type="button" title={label} aria-label={label} aria-pressed={opts.on} disabled={opts.disabled} onClick={run} className={cn('grid size-11 shrink-0 place-items-center rounded-xl transition-colors disabled:opacity-35 [&_svg]:size-5', opts.on ? 'bg-brand text-on-brand' : 'hover:bg-sunken')}><Icon aria-hidden /></button>
  )
  const shown = draft ? [...objects, draft] : objects
  const cursor = mode === 'select' ? 'default' : mode === 'pan' ? 'grab' : 'crosshair'
  const inkColor = active?.color || color

  return (
    <div className="flex h-[calc(100dvh-1.5rem)] flex-col lg:h-[calc(100dvh-1.75rem)]">
      <div className="mb-2 flex items-center gap-2">
        <Button asChild variant="ghost" size="icon" className="-ml-2" aria-label={t('Els meus fitxers')}><Link to="/documents/fitxers"><ArrowLeft /></Link></Button>
        <Input aria-label={t('Nom del dibuix')} maxLength={120} className="min-w-0 flex-1 border-transparent bg-transparent px-2 font-display text-lg font-bold hover:border-line" value={title} onChange={(e) => { setTitle(e.target.value); persist({ title: e.target.value.trim() || t('Sense títol') }) }} onBlur={() => setTitle(current.current.title)} />
        <SaveStatus state={state} />
        <Menu trigger={<Button size="icon" variant="ghost" aria-label={t('Més opcions')}><EllipsisVertical /></Button>} items={[
          { label: t('Desa en PNG'), icon: ImageDown, onSelect: () => void attempt(async () => download(await drawingBlob({ objects }), fileName(current.current.title, 'png'))) },
          { label: t('Insereix en un document'), icon: FilePlus2, onSelect: () => setDialog('note') },
          { label: t('Copia al temari'), icon: BookPlus, onSelect: () => setDialog('copy') }, remoteReady && { label: t('Comparteix amb la classe'), icon: Share2, onSelect: () => setDialog('share') },
          { label: t('Neteja el llenç'), icon: Trash2, danger: true, disabled: !objects.length, onSelect: () => { commit([]); toast(t('Llenç buit.'), { action: { label: t('Desfés'), onClick: () => undoRef.current() } }) } },
        ]} />
      </div>
      <div ref={box} role="application" aria-label={t('Llenç de dibuix. Tria un element a la llista i mou-lo amb les fletxes.')} tabIndex={0} onKeyDown={onKey}
        className="relative min-h-0 flex-1 touch-none overflow-hidden rounded-card border border-line bg-sunken" style={{ cursor }}>
        <Stage ref={stage} width={size.w} height={size.h} scaleX={scale} scaleY={scale} x={origin.x} y={origin.y}
          onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onTouchMove={touch} onTouchEnd={() => { pinch.current = null }}
          onWheel={(e) => { if (!e.evt.ctrlKey) return; e.evt.preventDefault(); const p = stage.current?.getPointerPosition(); zoomBy(e.evt.deltaY > 0 ? 0.9 : 1.1, p?.x, p?.y) }}>
          <Layer clipX={0} clipY={0} clipWidth={W} clipHeight={H}>
            <Rect name="fons" width={W} height={H} fill="white" />
            {shown.map((o, i) => <Item key={i} o={o} index={i} assets={assets} selectable={mode === 'select'} onSelect={setSelected} onChange={replaceAt} onEdit={edit} />)}
          </Layer>
          <Layer>
            <Transformer ref={transformer} rotateEnabled={false} flipEnabled={false} ignoreStroke keepRatio={active?.kind === 'image'} anchorSize={14} anchorCornerRadius={4} borderStroke="#1742cc" anchorStroke="#1742cc" padding={4}
              boundBoxFunc={(old, next) => (next.width < 8 && next.height < 8 ? old : next)} />
          </Layer>
        </Stage>
        <div className="absolute top-2 right-2 flex flex-col rounded-2xl border border-line bg-surface/95 p-1 shadow-sm">
          {tool('in', ZoomIn, t('Apropa'), () => zoomBy(1.3), { disabled: view.zoom >= 6 })}{tool('out', ZoomOut, t('Allunya'), () => zoomBy(1 / 1.3), { disabled: view.zoom <= 1 })}
          {view.zoom > 1 && tool('fit', Maximize, t('Ajusta'), () => setView({ zoom: 1, x: 0, y: 0 }))}
        </div>
      </div>
      <div className="mt-2 rounded-2xl border border-line bg-surface p-1.5 shadow-sm">
        <div role="toolbar" aria-label={t('Eines de dibuix')} className="no-scrollbar flex gap-0.5 overflow-x-auto xl:justify-center">
          {MODES.map(([k, Icon, label]) => tool(k, Icon, t(label), () => { setMode(k); if (k !== 'select') setSelected(-1) }, { on: mode === k }))}
          {tool('image', ImagePlus, t('Afegeix una imatge'), () => picture.current?.click())}
          <span aria-hidden className="mx-1 w-px shrink-0 bg-line" />
          {tool('undo', Undo2, t('Desfés'), undo, { disabled: !back.length })}{tool('redo', Redo2, t('Refés'), redo, { disabled: !forward.length })}{tool('del', Trash2, t('Esborra la selecció'), removeSelected, { disabled: !active })}
        </div>
        <div className="no-scrollbar mt-1 flex items-center gap-2 overflow-x-auto border-t border-line px-1 py-1.5 xl:justify-center">
          {COLORS.map((c) => <button key={c} type="button" aria-label={`${t('Color')} ${c}`} aria-pressed={inkColor === c} onClick={() => { setColor(c); style({ color: c }) }} className={cn('size-8 shrink-0 rounded-full border-2 border-surface', inkColor === c && 'ring-2 ring-ink')} style={{ background: c }} />)}
          <input type="color" aria-label={t('Un altre color')} value={inkColor} onChange={(e) => { setColor(e.target.value); if (active && active.kind !== 'image') { const next = objects.map((x, i) => (i === selected ? { ...x, color: e.target.value } : x)); setObjects(next); persist({ objects: next }) } }} className="size-9 shrink-0 rounded-lg" />
          <label className="flex shrink-0 items-center gap-2 text-sm"><span>{t('Gruix')}</span><input type="range" min={1} max={40} value={active?.width || width} onChange={(e) => { const w = +e.target.value; setWidth(w); if (active && active.kind !== 'text' && active.kind !== 'image') { const next = objects.map((x, i) => (i === selected ? { ...x, width: w } : x)); setObjects(next); persist({ objects: next }) } }} className="w-24 accent-(--brand)" /></label>
          <Select aria-label={t('Elements del dibuix')} className="w-44 shrink-0" value={String(selected)} onChange={(e) => { setMode('select'); setSelected(Number(e.target.value)); box.current?.focus() }} options={[['-1', t('{{count}} elements', { count: objects.length })], ...objects.map((o, i): [string, string] => [String(i), `${i + 1} · ${o.kind === 'text' ? o.text?.slice(0, 30) : t(NAMES[o.kind])}`])]} />
          {active?.kind === 'text' && <Button size="sm" onClick={() => edit(selected)}><Type />{t('Edita el text')}</Button>}
        </div>
      </div>
      <input ref={picture} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void importPicture(f) }} />
      {textBox && <TextDialog o={objects[textBox.index]} onClose={() => setTextBox(null)} onSave={placeText} />}
      {dialog === 'note' && (
        <Dialog open onClose={() => setDialog(null)} title={t('Insereix en un document')} description={t('El dibuix s’afegeix al final com a imatge.')}>
          <Button variant="primary" className="w-full" onClick={() => insertInto('')}><FilePlus2 />{t('Document nou')}</Button>
          {notes?.map((n) => <Button key={n.id} className="w-full justify-start" onClick={() => insertInto(n.id)}>{n.title}</Button>)}
        </Dialog>
      )}
      {(dialog === 'copy' || dialog === 'share') && <DescribeDialog text={objects.filter((o) => o.kind === 'text').map((o) => o.text).join('\n')} onClose={() => setDialog(null)}
        onSave={(d) => attempt(async () => { await flush(); await copyToLibrary(study, current.current.title, await drawingBlob({ objects }), 'png', dialog === 'share', d); go('/estudi/importa') })} />}
    </div>
  )
}

function TextDialog({ o, onSave, onClose }: { o?: Shape; onSave: (text: string, size: number) => void; onClose: () => void }) {
  const { t } = useTranslation()
  const [text, setText] = useState(o?.text || '')
  const [size, setSize] = useState(o ? Math.round((o.h / (o.text || '').split('\n').length) * 0.8) : 36)
  return (
    <Dialog open onClose={onClose} title={t('Quadre de text')} footer={<Button variant="primary" onClick={() => onSave(text, size)}>{t('Desa')}</Button>}>
      <Field label={t('Text')}>{(id) => <Textarea id={id} autoFocus value={text} onChange={(e) => setText(e.target.value)} />}</Field>
      <Field label={t('Mida')}>{(id) => <Input id={id} type="number" min={10} max={180} value={size || ''} onChange={(e) => setSize(+e.target.value)} />}</Field>
    </Dialog>
  )
}
function DescribeDialog({ text, onSave, onClose }: { text: string; onSave: (d: string) => void; onClose: () => void }) {
  const { t } = useTranslation()
  const [value, setValue] = useState(text)
  return (
    <Dialog open onClose={onClose} title={t('Descriu l’esquema')} description={t('El text permet cercar-lo i preparar-ne preguntes. Conserves el dibuix original.')} footer={<Button variant="primary" onClick={() => onSave(value)}>{t('Revisa la còpia')}</Button>}>
      <Field label={t('Descripció')}>{(id) => <Textarea id={id} className="min-h-40" value={value} onChange={(e) => setValue(e.target.value)} />}</Field>
    </Dialog>
  )
}
