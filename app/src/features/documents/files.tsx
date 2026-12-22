import { Link } from '@tanstack/react-router'
import { Copy, EllipsisVertical, FileInput, FilePlus2, FileText, ImageDown, PencilLine, Shapes, SquarePen, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { attempt, dateTime, download } from '@/app/lib'
import { useGo } from '@/app/param'
import { useRows, useStudy } from '@/app/study'
import { Button, Empty, PageHeader } from '@/components/ui/core'
import { askText } from '@/components/ui/dialog'
import { Menu } from '@/components/ui/menu'
import { type Drawing, type Note, put, remove } from '@/data/db'
import { fileName, uid } from '@/domain/text'
import { drawingBlob, drawingPng } from './paint'
import { createDrawing, createNote } from './store'

export default function Files() {
  const { t } = useTranslation()
  const { pid } = useStudy()
  const go = useGo()
  const notes = useRows('notes')
  const drawings = useRows('drawings')
  const input = useRef<HTMLInputElement>(null)
  if (!notes || !drawings) return null
  const newNote = () => attempt(async () => go(`/documents/nota/${await createNote(pid, `${t('Apunts')} ${notes.length + 1}`)}`))
  const newDrawing = () => attempt(async () => go(`/documents/dibuix/${await createDrawing(pid, `${t('Esquema')} ${drawings.length + 1}`)}`))
  const importWord = (file: File) => attempt(async () => {
    const { readWord } = await import('./word-read')
    const id = await createNote(pid, file.name.replace(/\.docx$/i, '') || t('Document'), await readWord(file))
    toast.success(t('Còpia importada. Revisa els estils i les imatges.'))
    go(`/documents/nota/${id}`)
  })
  const actions = <T extends Note | Drawing>(table: 'notes' | 'drawings', d: T, extra: Parameters<typeof Menu>[0]['items'] = []) => (
    <Menu trigger={<Button size="icon" variant="ghost" aria-label={t('Opcions de «{{title}}»', { title: d.title })}><EllipsisVertical /></Button>} items={[
      { label: t('Canvia el nom'), icon: PencilLine, onSelect: () => void attempt(async () => { const title = await askText({ title: t('Canvia el nom'), input: { label: t('Nom'), value: d.title } }); if (title) await put(table, pid, { ...d, title: title.slice(0, 120) } as never) }) },
      { label: t('Duplica'), icon: Copy, onSelect: () => void attempt(() => put(table, pid, { ...d, id: uid(), title: `${d.title} · ${t('còpia')}`.slice(0, 120), updated: Date.now() } as never)) },
      ...extra,
      { label: t('Esborra'), icon: Trash2, danger: true, onSelect: () => void attempt(async () => { await remove(table, pid, d.id); toast(t('«{{title}}» s’ha esborrat.', { title: d.title }), { duration: 8000, action: { label: t('Desfés'), onClick: () => void put(table, pid, d as never) } }) }) },
    ]} />
  )
  const recent = <T extends { updated: number }>(a: T, b: T) => b.updated - a.updated
  return (
    <>
      <PageHeader title={t('Els meus fitxers')} actions={<>
        <Button onClick={() => input.current?.click()}><FileInput />{t('Obre un Word')}</Button>
        <Button onClick={newDrawing}><Shapes />{t('Dibuix nou')}</Button>
        <Button variant="primary" onClick={newNote}><FilePlus2 />{t('Document nou')}</Button>
      </>}>{t('Privats i disponibles sense connexió.')}</PageHeader>
      <input ref={input} type="file" accept=".docx" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void importWord(f) }} />
      <h2 className="mb-3 text-xl font-bold">{t('Documents')}</h2>
      {notes.length ? (
        <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
          {notes.sort(recent).map((n) => (
            <li key={n.id} className="flex items-center gap-1 pr-2">
              <Link to="/documents/nota/$id" params={{ id: n.id }} className="flex min-w-0 flex-1 items-center gap-4 px-4 py-3.5 hover:bg-sunken"><FileText className="size-5 shrink-0 text-brand" aria-hidden /><span className="min-w-0"><strong className="block truncate">{n.title}</strong>{n.updated > 0 && <span className="text-sm text-soft">{dateTime(n.updated)}</span>}</span></Link>
              {actions('notes', n)}
            </li>
          ))}
        </ul>
      ) : <Empty icon={SquarePen} title={t('Encara no hi ha documents')} action={<><Button variant="primary" onClick={newNote}>{t('Document nou')}</Button><Button asChild><Link to="/practica/plantilles">{t('Tria una plantilla')}</Link></Button></>} />}
      <h2 className="mt-8 mb-3 text-xl font-bold">{t('Dibuixos')}</h2>
      {drawings.length ? (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {drawings.sort(recent).map((d) => (
            <li key={d.id} className="overflow-hidden rounded-card border border-line bg-surface">
              <Link to="/documents/dibuix/$id" params={{ id: d.id }} aria-label={d.title} className="block border-b border-line bg-white"><Thumbnail d={d} /></Link>
              <div className="flex items-center gap-1 pl-4"><strong className="min-w-0 flex-1 truncate">{d.title}</strong>{actions('drawings', d, [{ label: t('Desa en PNG'), icon: ImageDown, onSelect: () => void attempt(async () => download(await drawingBlob(d), fileName(d.title, 'png'))) }])}</div>
            </li>
          ))}
        </ul>
      ) : <Empty icon={Shapes} title={t('Encara no hi ha dibuixos')} action={<Button onClick={newDrawing}>{t('Dibuix nou')}</Button>}>{t('Fes-hi genogrames, ecomapes o esquemes per estudiar.')}</Empty>}
    </>
  )
}
function Thumbnail({ d }: { d: Drawing }) {
  const [src, setSrc] = useState('')
  useEffect(() => { let on = true; drawingPng(d, 0.35).then((s) => { if (on) setSrc(s) }, () => {}); return () => { on = false } }, [d])
  return src ? <img src={src} alt="" className="aspect-[3/2] w-full" /> : <span className="block aspect-[3/2]" />
}
