import { Link, useParams } from '@tanstack/react-router'
import { ArrowLeft, Copy, Download, EllipsisVertical, Globe, GraduationCap, NotebookPen, SpellCheck, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { attempt, download } from '@/app/lib'
import { useGo, useParam } from '@/app/param'
import { useOne, useStudy } from '@/app/study'
import { Badge, Button, Callout, Disclosure, Empty, Textarea } from '@/components/ui/core'
import { confirm, Dialog } from '@/components/ui/dialog'
import { Menu } from '@/components/ui/menu'
import { db, one, put } from '@/data/db'
import { builtinDoc, SOURCES } from '@/domain/content'
import { defaultPlan } from '@/domain/quiz'
import type { Doc } from '@/domain/types'
import { setSpellingText } from '../documents/spelling-store'
import { setPlan } from '../quiz/plan-store'
import { deleteDoc, setDraft } from './actions'
import { DocBadges } from './library'

export const SourceRef = ({ i }: { i: number }) => {
  const s = SOURCES[i]
  return s ? <a className="font-medium text-brand underline underline-offset-3" href={s[1]} target="_blank" rel="noopener noreferrer">F{i} · {s[0]}</a> : null
}

/** Previsualització de les imatges importades. */
export function FileImage({ d }: { d: Doc }) {
  const file = useOne('files', d.id)
  const [src, setSrc] = useState('')
  const type = d.filename?.match(/\.(png|jpe?g|webp)$/i)?.[1]
  useEffect(() => {
    if (!file || !type) return
    const url = URL.createObjectURL(new Blob([file.blob], { type: `image/${/jpe?g/i.test(type) ? 'jpeg' : type.toLowerCase()}` }))
    setSrc(url)
    return () => URL.revokeObjectURL(url)
  }, [file, type])
  return src ? <img src={src} alt={d.title} className="mb-5 max-h-[60vh] rounded-2xl border border-line bg-white" /> : null
}
export async function downloadOriginal(pid: string, d: Doc) {
  const f = await one('files', pid, d.id)
  if (f) download(f.blob, d.filename || d.title)
}

export default function Reader() {
  const { t } = useTranslation()
  const study = useStudy()
  const go = useGo()
  const { id } = useParams({ strict: false }) as { id: string }
  const [partId] = useParam('apartat')
  const [noting, setNoting] = useState(false)
  const d = study.doc(id)
  useEffect(() => { if (partId) document.getElementById(`p-${partId}`)?.scrollIntoView() }, [partId])
  if (!d) return <Empty title={t('Aquest document ja no hi és')} action={<Button asChild><Link to="/estudi/temari">{t('Torna al temari')}</Link></Button>} />

  const questions = (part: string) => study.bank.filter((q) => q.part === part && study.isActive(q)).length
  const total = d.parts.reduce((n, p) => n + questions(p.id), 0)
  const practise = (ids: string[]) => {
    const plan = defaultPlan()
    setPlan({ ...plan, codes: [d.code], parts: ids.map((x) => ({ id: x, w: 1 })), level: 'Totes' })
    go('/estudi/test')
  }
  const usable = d.parts.filter((p) => p.body && !study.blocked.has(p.id)).map((p) => p.id)

  return (
    <article>
      <Button variant="ghost" size="sm" asChild className="no-print mb-2 -ml-2"><Link to="/estudi/temari"><ArrowLeft />{t('Temari')}</Link></Button>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 rounded-[1.75rem] border border-transparent bg-hero p-5 text-white sm:p-8 dark:border-line print:border-line print:bg-transparent print:p-0 print:text-ink">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-lime print:text-ink">{d.code}{study.moduleName(d.code) !== d.title && ` · ${study.moduleName(d.code)}`}</p>
          <h1 className="mt-1 text-[1.75rem] font-bold sm:text-4xl">{d.title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <DocBadges d={d} />
            {[t('{{count}} apartats', { count: d.parts.length }), t('{{count}} preguntes', { count: total }), d.version, d.public && !builtinDoc.has(d.id) && t('Exportable')].filter(Boolean).map((x) => (
              <Badge key={String(x)} className="bg-white/12 text-white print:text-ink">{x}</Badge>
            ))}
          </div>
        </div>
        <div className="no-print flex gap-2">
          <Button variant="lime" onClick={() => practise(usable)}><GraduationCap />{t('Practica')}</Button>
          <Menu trigger={<Button variant="hero" size="icon" aria-label={t('Més opcions')}><EllipsisVertical /></Button>} items={[
            { label: t('Anotació privada'), icon: NotebookPen, onSelect: () => setNoting(true) },
            d.hasFile && { label: t('Desa l’original'), icon: Download, onSelect: () => void attempt(() => downloadOriginal(study.pid, d)) },
            d.filename && { label: t('Crea una versió corregida'), icon: Copy, onSelect: () => void attempt(async () => {
              const f = await one('files', study.pid, d.id)
              const { title, code, unit, tags, author, version, url, license, old, filename, hash, extracted } = d
              setDraft({ blob: f?.blob || null, doc: { title, code, unit, tags, author, version: `${version}b`, url, license, old, filename, hash, extracted, warnings: ['Es conservarà la versió anterior.'], parts: d.parts.map((p) => ({ ...p, id: crypto.randomUUID() })) } })
              go('/estudi/importa')
            }) },
            !d.group && !builtinDoc.has(d.id) && { label: d.public ? t('Desactiva l’exportació') : t('Permet compartir-lo en paquets'), icon: Globe, onSelect: () => void attempt(async () => {
              if (d.public || await confirm({ title: t('Tens permís per compartir-lo?'), body: t('El text podrà formar part dels paquets que exportis. Comprova que no conté dades personals.'), action: t('Sí, en tinc permís') }))
                await put('docs', study.pid, { ...d, public: !d.public })
            }) },
            !builtinDoc.has(d.id) && { label: t('Esborra'), icon: Trash2, danger: true, onSelect: () => void attempt(async () => {
              if (!await confirm({ title: t('Vols esborrar «{{title}}»?', { title: d.title }), body: t('També s’esborraran les seves preguntes. Els resultats anteriors es conserven.'), action: t('Esborra'), danger: true })) return
              await deleteDoc(study, d.id)
              go('/estudi/temari')
              toast.success(t('Document esborrat.'))
            }) },
          ]} />
        </div>
      </header>
      <div className="grid gap-8 lg:grid-cols-[1fr_15rem]">
        <div className="min-w-0 space-y-10">
          {d.personalNote && (
            <Callout tone="peach"><strong>{t('La teva anotació')}</strong><p className="whitespace-pre-wrap">{d.personalNote}</p></Callout>
          )}
          <FileImage d={d} />
          {d.parts.map((p) => {
            const n = questions(p.id)
            return (
              <section key={p.id} id={`p-${p.id}`} className="scroll-mt-20">
                <h2 className="text-xl font-bold sm:text-2xl">{p.title}</h2>
                {study.blocked.has(p.id) && <Callout tone="warn" className="mt-3">{t('Apartat bloquejat per una contradicció pendent.')}</Callout>}
                {builtinDoc.has(d.id) ? <Guide text={p.body} /> : <Body text={p.body} />}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button size="sm" variant="tint" onClick={() => practise([p.id])}><GraduationCap />{n ? t('Practica {{count}} preguntes', { count: n }) : t('Prepara preguntes')}</Button>
                  <Button size="sm" variant="ghost" onClick={() => { setSpellingText(p.body); go('/documents/corrector') }}><SpellCheck />{t('Revisa’n una còpia')}</Button>
                </div>
              </section>
            )
          })}
          <Disclosure title={t('Procedència i versions')}>
            <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[auto_1fr] [&_dt]:font-semibold [&_dt]:text-soft">
              <dt>{t('Autoria')}</dt><dd>{d.author || '—'}</dd><dt>{t('Llicència')}</dt><dd>{d.license}</dd><dt>{t('Data')}</dt><dd>{d.date}</dd>
              {d.url && <><dt>URL</dt><dd>{d.url}</dd></>}
              <dt>SHA-256</dt><dd className="break-all">{d.hash}</dd>
              {d.refs.length > 0 && <><dt>{t('Referències')}</dt><dd className="flex flex-col gap-1">{d.refs.map((i) => <SourceRef key={i} i={i} />)}</dd></>}
            </dl>
          </Disclosure>
        </div>
        {d.parts.length > 1 && (
          <nav aria-label={t('Apartats')} className="no-print sticky top-8 hidden max-h-[80vh] self-start overflow-y-auto lg:block">
            <p className="mb-2 text-sm font-semibold text-soft">{t('En aquest document')}</p>
            <ul className="space-y-0.5 border-l border-line">
              {d.parts.map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => document.getElementById(`p-${p.id}`)?.scrollIntoView({ behavior: 'smooth' })} className="-ml-px border-l-2 border-transparent px-3 py-1.5 text-left text-sm text-soft hover:border-brand hover:text-ink">{p.title}</button>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
      {noting && <NoteDialog d={d} onClose={() => setNoting(false)} />}
    </article>
  )
}

/** Ressalta els termes «Terme · definició» dels glossaris. */
export function Body({ text }: { text: string }) {
  return (
    <div className="reading mt-3">
      {text.split('\n').map((line, i, all) => {
        const m = line.match(/^([^·]{2,60}) · (.+)$/)
        return <span key={i}>{m ? <><strong>{m[1]}</strong> · {m[2]}</> : line}{i < all.length - 1 && '\n'}</span>
      })}
    </div>
  )
}

const DEFINITION = /^([^·\n]{2,60}) · (.+)$/

/** Fitxa del mòdul: hores, resultats d’aprenentatge i blocs orientatius. */
function Syllabus({ intro, blocks }: { intro: string; blocks: string[] }) {
  const [, hours, ...notes] = intro.split('\n')
  const outcomes = blocks.filter((b) => /^RA \d+ · /.test(b))
  const rest = blocks.filter((b) => !outcomes.includes(b))
  return (
    <div className="mt-4 overflow-hidden rounded-card border border-line bg-surface">
      <dl className="grid grid-cols-2 divide-x divide-line border-b border-line">
        {hours.split(' · ').map((h) => {
          const [, amount, where] = h.match(/^([\d.]+ h) (.+)$/) || ['', h, '']
          return <div key={h} className="flex flex-col-reverse px-4 py-4 sm:px-6"><dt className="text-sm text-soft">{where}</dt><dd className="font-display text-2xl font-bold">{amount}</dd></div>
        })}
      </dl>
      {outcomes.length > 0 && (
        <ol className="divide-y divide-line">
          {outcomes.map((b) => {
            const [head, ...criteria] = b.split('\n')
            const [ra, title] = head.split(' · ')
            return (
              <li key={b} className="flex items-start gap-3 px-4 py-3.5 sm:gap-4 sm:px-6">
                <Badge className="mt-0.5 min-w-12 shrink-0 justify-center">{ra}</Badge>
                <div className="min-w-0"><p className="font-semibold">{title}</p><p className="mt-0.5 text-[0.95rem] text-soft">{criteria.join(' ')}</p></div>
              </li>
            )
          })}
        </ol>
      )}
      {rest.map((b) => {
        const [title, ...items] = b.split('\n')
        return (
          <div key={b} className="border-t border-line px-4 py-4 sm:px-6">
            <p className="font-semibold">{title}</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[0.95rem] marker:text-brand">{items.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        )
      })}
      {notes.length > 0 && <p className="border-t border-line bg-sunken px-4 py-3 text-sm text-soft first:border-0 sm:px-6">{notes.join(' ')}</p>}
    </div>
  )
}

/** Text de les guies de sèrie: separa la fitxa del mòdul, les definicions i les propostes del text corregut. */
function Guide({ text }: { text: string }) {
  const [intro, ...blocks] = text.split(/\n{2,}/)
  if (/^.+\n\d+ h /.test(intro)) return <Syllabus intro={intro} blocks={blocks} />
  const all = [intro, ...blocks]
  const definitions = all.flatMap((b) => { const m = b.match(DEFINITION); return m ? [[m[1], m[2]]] : [] })
  return (
    <div className="mt-3 space-y-5">
      {all.filter((b) => !DEFINITION.test(b)).map((b) => {
        const [title, ...lines] = b.split('\n')
        return lines.length
          ? <div key={b} className="rounded-card border border-line border-l-4 border-l-brand bg-surface px-4 py-4 sm:px-6"><p className="font-semibold">{title}</p><p className="reading mt-1">{lines.join('\n')}</p></div>
          : <p key={b} className="reading text-[1.05rem]">{b}</p>
      })}
      {definitions.length > 0 && (
        <dl className="divide-y divide-line rounded-card border border-line bg-surface">
          {definitions.map(([term, meaning]) => (
            <div key={term} className="gap-6 px-4 py-3.5 sm:grid sm:grid-cols-[11rem_1fr] sm:px-6"><dt className="font-semibold">{term}</dt><dd className="mt-0.5 text-soft sm:mt-0">{meaning}</dd></div>
          ))}
        </dl>
      )}
    </div>
  )
}

export function NoteDialog({ d, onClose }: { d: Doc; onClose: () => void }) {
  const { t } = useTranslation()
  const { pid } = useStudy()
  const [text, setText] = useState(d.personalNote || '')
  return (
    <Dialog open onClose={onClose} title={t('Anotació privada')} description={t('Només es desa en aquest perfil.')}
      footer={<Button variant="primary" onClick={() => attempt(async () => {
        const base = builtinDoc.get(d.id)
        const next = { ...d, personalNote: text.trim() || undefined }
        // Sense anotació, la guia torna a ser la de sèrie.
        if (base && !next.personalNote && base.version === d.version) await db.docs.delete([pid, d.id])
        else await put('docs', pid, next)
        onClose()
      })}>{t('Desa')}</Button>}>
      <Textarea aria-label={t('Anotació privada')} value={text} onChange={(e) => setText(e.target.value)} className="min-h-40" />
    </Dialog>
  )
}
