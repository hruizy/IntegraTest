import { Link, useParams } from '@tanstack/react-router'
import { type Editor, EditorContent, useEditor, useEditorState } from '@tiptap/react'
import {
  AlignCenter, AlignJustify, AlignLeft, AlignRight, ArrowLeft, Bold, BookPlus, ChevronDown, Columns3, EllipsisVertical, FileDown, FileText, Image as ImageIcon, Italic, Link2, List, ListOrdered, type LucideIcon,
  Printer, Redo2, Replace, Rows3, Search, Shapes, Share2, SpellCheck, Strikethrough, Table as TableIcon, Trash2, Underline, Undo2, X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useAutosave } from '@/app/autosave'
import { attempt, download } from '@/app/lib'
import { useGo } from '@/app/param'
import { useOne, useRows, useStudy } from '@/app/study'
import { SaveStatus } from '@/components/save-status'
import { Badge, Button, cn, Empty, Input } from '@/components/ui/core'
import { askText, Dialog } from '@/components/ui/dialog'
import { Menu } from '@/components/ui/menu'
import { db, type Note } from '@/data/db'
import { canon, commonCA } from '@/domain/spelling'
import { check, fileName, safeLink } from '@/domain/text'
import { cleanHtml, extensions, type Mark, spellKey, textBlocks } from './extensions'
import { readPicture } from './images'
import { drawingPng } from './paint'
import { checkSpelling } from './spelling-client'
import { remoteReady } from '../classroom/remote'
import { copyToLibrary } from './store'

export default function NotePage() {
  const { t } = useTranslation()
  const { id } = useParams({ strict: false }) as { id: string }
  const note = useOne('notes', id)
  if (note === undefined) return null
  if (!note) return <Empty title={t('Aquest document ja no hi és')} action={<Button asChild><Link to="/documents/fitxers">{t('Els meus fitxers')}</Link></Button>} />
  return <NoteEditor key={note.id} initial={note} />
}

const toHtml = (e: Editor) => (e.isEmpty ? '' : e.getHTML())

function NoteEditor({ initial }: { initial: Note }) {
  const { t } = useTranslation()
  const study = useStudy()
  const go = useGo()
  const { pid } = study
  const [title, setTitle] = useState(initial.title)
  const { state, change, flush } = useAutosave<Partial<Note>>(async (v) => {
    const n = await db.notes.update([pid, initial.id], { ...v, updated: Date.now() })
    check(n, 'Aquest document ja no hi és')
  })
  const live = useRef({ title: initial.title })
  const [proof, setProof] = useState(true)
  const [finding, setFinding] = useState(false)
  const [dialog, setDialog] = useState<'drawing' | null>(null)
  const picture = useRef<HTMLInputElement>(null)
  const editorRef = useRef<Editor | null>(null)
  const insertPicture = (f: File) => attempt(async () => { const { src } = await readPicture(f); editorRef.current?.chain().focus().setImage({ src, alt: f.name.replace(/\.\w+$/, '') }).run() })
  const plugins = useMemo(() => extensions(t('Escriu aquí els teus apunts…')), [t])
  const editor = useEditor({
    extensions: plugins,
    content: cleanHtml(initial.html),
    editorProps: {
      attributes: { 'aria-label': t('Text del document'), 'aria-multiline': 'true', role: 'textbox', lang: 'ca', spellcheck: 'false', autocorrect: 'off' },
      transformPastedHTML: cleanHtml,
      handleDrop: (_v, e) => { const f = e.dataTransfer?.files[0]; if (f?.type.startsWith('image/')) { e.preventDefault(); void insertPicture(f); return true } return false },
      handlePaste: (_v, e) => { const f = e.clipboardData?.files[0]; if (f?.type.startsWith('image/')) { void insertPicture(f); return true } return false },
    },
    onUpdate: ({ editor: e }) => change({ title: live.current.title, html: toHtml(e) }),
  }, [initial.id])
  editorRef.current = editor
  if (!editor) return null

  const rename = (value: string) => {
    setTitle(value)
    live.current.title = value.trim() || t('Sense títol')
    change({ title: live.current.title, html: toHtml(editor) })
  }
  const word = async () => { const { writeWord } = await import('./word-write'); return writeWord(editor.getJSON()) }
  const publish = (share: boolean) => attempt(async () => { await flush(); await copyToLibrary(study, live.current.title, await word(), 'docx', share); go('/estudi/importa') })
  const addLink = () => attempt(async () => {
    const current = editor.getAttributes('link').href as string | undefined
    const url = await askText({ title: t('Enllaç'), input: { label: t('Adreça web o correu (mailto:)'), value: current || 'https://' } })
    if (url === null) return
    check(safeLink(url), 'Escriu un enllaç que comenci per https:// o mailto:.')
    if (editor.state.selection.empty && !current) editor.chain().focus().insertContent({ type: 'text', text: url, marks: [{ type: 'link', attrs: { href: url } }] }).run()
    else editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  })

  return (
    <div className="mx-auto max-w-4xl">
      <div className="no-print mb-3 flex items-center gap-2">
        <Button asChild variant="ghost" size="icon" className="-ml-2" aria-label={t('Els meus fitxers')}><Link to="/documents/fitxers"><ArrowLeft /></Link></Button>
        <Input aria-label={t('Nom del document')} className="min-w-0 flex-1 border-transparent bg-transparent px-2 font-display text-lg font-bold hover:border-line sm:text-xl" maxLength={120} value={title} onChange={(e) => rename(e.target.value)} onBlur={() => setTitle(live.current.title)} />
        <SaveStatus state={state} />
        <Menu trigger={<Button size="icon" variant="ghost" aria-label={t('Més opcions')}><EllipsisVertical /></Button>} items={[
          { label: t('Desa en Word (DOCX)'), icon: FileDown, onSelect: () => void attempt(async () => download(await word(), fileName(live.current.title, 'docx'))) },
          { label: t('Imprimeix o desa en PDF'), icon: Printer, onSelect: () => { setTimeout(() => window.print(), 100) } },
          { label: t('Cerca i substitueix'), icon: Search, onSelect: () => setFinding(true) },
          { label: proof ? t('Atura la revisió ortogràfica') : t('Revisa l’ortografia'), icon: SpellCheck, onSelect: () => setProof(!proof) },
          { label: t('Copia al temari'), icon: BookPlus, onSelect: () => void publish(false) },
          remoteReady && { label: t('Comparteix amb la classe'), icon: Share2, onSelect: () => void publish(true) },
        ]} />
      </div>
      <Toolbar editor={editor} onPicture={() => picture.current?.click()} onDrawing={() => setDialog('drawing')} onLink={addLink} />
      {finding && <FindBar editor={editor} onClose={() => setFinding(false)} />}
      <input ref={picture} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void insertPicture(f) }} />
      <EditorContent editor={editor} className="paper rounded-card border border-line bg-white px-5 py-7 text-[#17332e] shadow-sm [color-scheme:light] sm:px-14 sm:py-12" />
      {proof && <Proof editor={editor} />}
      {dialog === 'drawing' && <DrawingPicker onClose={() => setDialog(null)} onPick={(src, alt) => { setDialog(null); editor.chain().focus().setImage({ src, alt }).run() }} />}
    </div>
  )
}

const keep = (e: { preventDefault: () => void }) => e.preventDefault()
function Tool({ icon: Icon, label, on, ...p }: { icon: LucideIcon; label: string; on?: boolean; onClick: () => void; disabled?: boolean }) {
  return <button type="button" title={label} aria-label={label} aria-pressed={on} onMouseDown={keep} className={cn('grid size-10 shrink-0 place-items-center rounded-lg transition-colors disabled:opacity-35 [&_svg]:size-5', on ? 'bg-tint text-on-tint' : 'hover:bg-sunken')} {...p}><Icon aria-hidden /></button>
}
const Separator = () => <span aria-hidden className="mx-1 h-6 w-px shrink-0 bg-line" />

/** Desplaçament del teclat tàctil, per mantenir la barra visible a l’iPhone. */
function useKeyboardInset() {
  const [inset, setInset] = useState(0)
  useEffect(() => {
    const v = window.visualViewport
    if (!v) return
    const update = () => setInset(Math.max(0, Math.round(window.innerHeight - v.height - v.offsetTop)))
    v.addEventListener('resize', update)
    v.addEventListener('scroll', update)
    return () => { v.removeEventListener('resize', update); v.removeEventListener('scroll', update) }
  }, [])
  return inset
}

const PT = ['8pt', '10pt', '12pt', '14pt', '18pt', '24pt', '36pt']
function Toolbar({ editor, onPicture, onDrawing, onLink }: { editor: Editor; onPicture: () => void; onDrawing: () => void; onLink: () => void }) {
  const { t } = useTranslation()
  const inset = useKeyboardInset()
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      block: ([1, 2, 3] as const).find((level) => e.isActive('heading', { level })) || 0, size: (e.getAttributes('textStyle').fontSize as string) || '',
      bold: e.isActive('bold'), italic: e.isActive('italic'), underline: e.isActive('underline'), strike: e.isActive('strike'), link: e.isActive('link'), bullet: e.isActive('bulletList'), ordered: e.isActive('orderedList'),
      table: e.isActive('table'), align: (['center', 'right', 'justify'] as const).find((a) => e.isActive({ textAlign: a })) || 'left', undo: e.can().undo(), redo: e.can().redo(),
    }),
  })
  const run = () => editor.chain().focus()
  const AlignIcon = { left: AlignLeft, center: AlignCenter, right: AlignRight, justify: AlignJustify }[s.align] || AlignLeft
  const select = 'h-10 shrink-0 rounded-lg bg-transparent px-2 text-sm font-semibold hover:bg-sunken'
  return (
    <div role="toolbar" aria-label={t('Format')} style={{ bottom: inset }}
      className="no-print no-scrollbar fixed inset-x-0 z-30 flex items-center gap-0.5 overflow-x-auto border-t border-line bg-surface px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] lg:sticky lg:top-2 lg:bottom-auto lg:mb-4 lg:rounded-2xl lg:border lg:pb-1 lg:shadow-sm">
      <Tool icon={Undo2} label={t('Desfés')} disabled={!s.undo} onClick={() => run().undo().run()} />
      <Tool icon={Redo2} label={t('Refés')} disabled={!s.redo} onClick={() => run().redo().run()} />
      <Separator />
      <select className={select} aria-label={t('Estil')} value={s.block} onChange={(e) => { const n = Number(e.target.value); if (n) run().setHeading({ level: n as 1 | 2 | 3 }).run(); else run().setParagraph().run() }}>
        <option value={0}>{t('Paràgraf')}</option>{[1, 2, 3].map((n) => <option key={n} value={n}>{t('Títol')} {n}</option>)}
      </select>
      <Tool icon={Bold} label={t('Negreta')} on={s.bold} onClick={() => run().toggleBold().run()} />
      <Tool icon={Italic} label={t('Cursiva')} on={s.italic} onClick={() => run().toggleItalic().run()} />
      <Tool icon={Underline} label={t('Subratllat')} on={s.underline} onClick={() => run().toggleUnderline().run()} />
      <Tool icon={List} label={t('Vinyetes')} on={s.bullet} onClick={() => run().toggleBulletList().run()} />
      <Tool icon={ListOrdered} label={t('Numeració')} on={s.ordered} onClick={() => run().toggleOrderedList().run()} />
      <Menu trigger={<button type="button" aria-label={t('Alineació')} className="flex h-10 shrink-0 items-center rounded-lg px-2 hover:bg-sunken"><AlignIcon className="size-5" aria-hidden /><ChevronDown className="size-3" aria-hidden /></button>} items={([['left', AlignLeft, t('Esquerra')], ['center', AlignCenter, t('Centre')], ['right', AlignRight, t('Dreta')], ['justify', AlignJustify, t('Justificat')]] as const).map(([v, icon, label]) => ({ label, icon, onSelect: () => { setTimeout(() => run().setTextAlign(v).run()) } }))} />
      <Separator />
      <Tool icon={Link2} label={s.link ? t('Treu l’enllaç') : t('Enllaç')} on={s.link} onClick={() => (s.link ? run().extendMarkRange('link').unsetLink().run() : onLink())} />
      <Tool icon={ImageIcon} label={t('Imatge')} onClick={onPicture} />
      <Tool icon={Shapes} label={t('Insereix un dibuix')} onClick={onDrawing} />
      {s.table ? (
        <Menu trigger={<button type="button" aria-label={t('Opcions de la taula')} className="flex h-10 shrink-0 items-center rounded-lg bg-tint px-2 text-on-tint"><TableIcon className="size-5" aria-hidden /><ChevronDown className="size-3" aria-hidden /></button>} items={[
          { label: t('Fila a sota'), icon: Rows3, onSelect: () => run().addRowAfter().run() }, { label: t('Columna a la dreta'), icon: Columns3, onSelect: () => run().addColumnAfter().run() },
          { label: t('Primera fila com a capçalera'), icon: TableIcon, onSelect: () => run().toggleHeaderRow().run() },
          { label: t('Esborra la fila'), icon: Trash2, onSelect: () => run().deleteRow().run() }, { label: t('Esborra la columna'), icon: Trash2, onSelect: () => run().deleteColumn().run() },
          { label: t('Esborra la taula'), icon: Trash2, danger: true, onSelect: () => run().deleteTable().run() },
        ]} />
      ) : <Tool icon={TableIcon} label={t('Taula')} onClick={() => run().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} />}
      <Separator />
      <select className={select} aria-label={t('Mida de lletra')} value={s.size} onChange={(e) => (e.target.value ? run().setFontSize(e.target.value).run() : run().unsetFontSize().run())}>
        <option value="">{t('Mida')}</option>{[...new Set([...PT, ...(s.size ? [s.size] : [])])].map((p) => <option key={p} value={p}>{p.replace('pt', ' pt')}</option>)}
      </select>
      <Tool icon={Strikethrough} label={t('Ratllat')} on={s.strike} onClick={() => run().toggleStrike().run()} />
    </div>
  )
}

/** Revisió local mentre s’escriu. Mostra l’avís del mot on hi ha el cursor. */
function Proof({ editor }: { editor: Editor }) {
  const { t } = useTranslation()
  const { pid, profile } = useStudy()
  const dictionary = profile.dictionary
  const ignored = useRef(new Set<string>())
  const generation = useRef(0)
  const [status, setStatus] = useState<'idle' | 'busy' | 'done' | 'error'>('idle')
  const review = useCallback(async () => {
    const id = ++generation.current
    const blocks = textBlocks(editor.state.doc)
    if (!blocks.some((b) => b.text.trim())) { editor.view.dispatch(editor.state.tr.setMeta(spellKey, [])); setStatus('idle'); return }
    setStatus('busy')
    try {
      const found = await checkSpelling(blocks.map((b) => b.text), dictionary)
      if (id !== generation.current || editor.isDestroyed) return
      const marks: Mark[] = blocks.flatMap((b, i) => found[i]
        // Els noms propis no es marquen mentre s’escriu.
        .filter((q) => !(/^\p{Lu}/u.test(q.raw) && q.dictionary && !commonCA.has(canon(q.raw))) && !ignored.current.has(`${q.type}:${q.raw}`))
        .map((q) => ({ ...q, from: b.from + q.start, to: b.from + q.end }))).slice(0, 200)
      editor.view.dispatch(editor.state.tr.setMeta(spellKey, marks))
      setStatus('done')
    } catch { if (id === generation.current) setStatus('error') }
  }, [editor, dictionary])
  useEffect(() => {
    let timer = setTimeout(review, 300)
    const onUpdate = () => { generation.current++; clearTimeout(timer); timer = setTimeout(review, 700) }
    editor.on('update', onUpdate)
    return () => { clearTimeout(timer); generation.current++; editor.off('update', onUpdate); if (!editor.isDestroyed) editor.view.dispatch(editor.state.tr.setMeta(spellKey, [])) }
  }, [editor, review])
  const { all, current } = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      const set = spellKey.getState(e.state)
      const pick = (d: { from: number; to: number; spec: { issue?: Mark } }) => ({ from: d.from, to: d.to, issue: d.spec.issue as Mark })
      const { from, to } = e.state.selection
      return { all: (set?.find() || []).map(pick), current: (set?.find(from, to) || []).map(pick)[0] }
    },
  })
  const jump = () => {
    const next = all.find((m) => m.from > editor.state.selection.to) || all[0]
    if (next) editor.chain().focus().setTextSelection({ from: next.from, to: next.to }).scrollIntoView().run()
  }
  const accept = (text: string) => {
    if (editor.state.doc.textBetween(current.from, current.to) !== current.issue.raw) return
    editor.chain().focus().insertContentAt({ from: current.from, to: current.to }, { type: 'text', text, marks: editor.state.doc.resolve(current.from + 1).marks().map((m) => m.toJSON()) }).run()
  }
  return (
    <aside aria-label={t('Revisió ortogràfica')} className="no-print fixed inset-x-3 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-20 mx-auto max-w-xl lg:inset-x-auto lg:right-6 lg:bottom-5 lg:w-96">
      {current ? (
        <div className="rounded-2xl border border-line bg-surface p-4 shadow-xl">
          <p className="flex items-center gap-2"><strong className="min-w-0 truncate">{current.issue.raw}</strong><Badge tone="peach">{t(current.issue.type)}</Badge><span className="ml-auto text-sm text-soft tabular-nums">{all.length}</span></p>
          <p className="mt-1 text-sm text-soft">{t(current.issue.reason)}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {current.issue.alternatives.map((a) => <Button key={a} size="sm" variant="primary" onMouseDown={keep} onClick={() => accept(a)}>{a.trim() === a ? a : `«${a}»`}</Button>)}
            <Button size="sm" onMouseDown={keep} onClick={() => { ignored.current.add(`${current.issue.type}:${current.issue.raw}`); void review() }}>{t('Ignora')}</Button>
            {current.issue.dictionary && <Button size="sm" variant="ghost" onMouseDown={keep} onClick={() => attempt(async () => { await db.profiles.update(pid, { dictionary: [...new Set([...dictionary, canon(current.issue.raw)])] }); toast.success(t('Afegit al teu diccionari.')) })}>{t('Afegeix al diccionari')}</Button>}
            {all.length > 1 && <Button size="sm" variant="ghost" onMouseDown={keep} onClick={jump}>{t('Següent avís')}</Button>}
          </div>
        </div>
      ) : (all.length > 0 || status === 'error') && (
        <Button size="sm" className="float-right rounded-full shadow-lg" onMouseDown={keep} onClick={status === 'error' ? () => void review() : jump}><SpellCheck />{status === 'error' ? t('Torna a provar el corrector') : t('{{count}} avisos', { count: all.length })}</Button>
      )}
    </aside>
  )
}

function FindBar({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const { t } = useTranslation()
  const [query, setQuery] = useState(() => { const { from, to } = editor.state.selection; return editor.state.doc.textBetween(from, Math.min(to, from + 100), ' ') })
  const [replacement, setReplacement] = useState('')
  const count = useEditorState({ editor, selector: ({ editor: e }) => matches(e, query).length })
  const next = () => {
    const list = matches(editor, query)
    const hit = list.find((m) => m.from >= editor.state.selection.to) || list[0]
    if (hit) editor.chain().setTextSelection(hit).scrollIntoView().run()
  }
  const selected = () => { const { from, to } = editor.state.selection; return editor.state.doc.textBetween(from, to) === query }
  return (
    <div role="search" className="no-print sticky top-2 z-20 mb-3 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface p-2 shadow-lg lg:top-16">
      <Input autoFocus className="h-10 w-40 flex-1" aria-label={t('Cerca')} placeholder={t('Cerca')} value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') next(); if (e.key === 'Escape') onClose() }} />
      <Input className="h-10 w-40 flex-1" aria-label={t('Substitueix per')} placeholder={t('Substitueix per')} value={replacement} onChange={(e) => setReplacement(e.target.value)} />
      <span className="px-1 text-sm text-soft tabular-nums" role="status">{query ? count : ''}</span>
      <Button size="sm" disabled={!count} onClick={next}><Search />{t('Següent')}</Button>
      <Button size="sm" disabled={!count} onClick={() => { if (selected()) editor.commands.command(({ tr }) => { tr.insertText(replacement); return true }); next() }}><Replace />{t('Substitueix')}</Button>
      <Button size="sm" variant="ghost" disabled={!count} onClick={() => {
        const list = matches(editor, query).reverse()
        editor.commands.command(({ tr }) => { for (const m of list) tr.insertText(replacement, m.from, m.to); return true })
        toast.success(t('{{count}} canvis fets.', { count: list.length }))
      }}>{t('Tots')}</Button>
      <Button size="icon" variant="ghost" className="size-10" aria-label={t('Tanca')} onClick={onClose}><X /></Button>
    </div>
  )
}
function matches(editor: Editor, query: string) {
  const out: { from: number; to: number }[] = []
  if (!query) return out
  for (const b of textBlocks(editor.state.doc)) for (let i = b.text.indexOf(query); i !== -1; i = b.text.indexOf(query, i + query.length)) out.push({ from: b.from + i, to: b.from + i + query.length })
  return out
}

function DrawingPicker({ onPick, onClose }: { onPick: (src: string, alt: string) => void; onClose: () => void }) {
  const { t } = useTranslation()
  const drawings = useRows('drawings')
  return (
    <Dialog open onClose={onClose} title={t('Insereix un dibuix')} description={t('S’hi afegeix una còpia. Els canvis posteriors del dibuix no alteraran el document.')}>
      {drawings?.length ? <ul className="space-y-2">{drawings.map((d) => <li key={d.id}><Button className="w-full justify-start" onClick={() => attempt(async () => onPick(await drawingPng(d), d.title))}><FileText />{d.title}</Button></li>)}</ul>
        : <Empty icon={Shapes} title={t('Encara no hi ha dibuixos')} action={<Button asChild><Link to="/documents/fitxers">{t('Els meus fitxers')}</Link></Button>} />}
    </Dialog>
  )
}
