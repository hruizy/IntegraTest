import { Link } from '@tanstack/react-router'
import { ArrowLeft, FilePlus2, FileText, Scale, Search } from 'lucide-react'
import { useDeferredValue, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParam } from '@/app/param'
import { type StudyContext, useStudy } from '@/app/study'
import { Badge, Button, Empty, Input, PageHeader, Select } from '@/components/ui/core'
import { norm } from '@/domain/text'
import type { Doc } from '@/domain/types'
import { ConflictsDialog } from './conflicts'

const kindOf = (d: Doc) => (d.group ? 'class' : d.hasFile || d.filename ? 'mine' : 'guide')
const indexes = new WeakMap<Doc, string[]>()
const indexOf = (d: Doc) => {
  let v = indexes.get(d)
  if (!v) { v = d.parts.map((p) => norm([d.title, d.tags, d.unit, d.code, p.title, p.body].join(' '))); indexes.set(d, v) }
  return v
}
export const DocBadges = ({ d }: { d: Doc }) => {
  const { t } = useTranslation()
  return (
    <span className="flex flex-wrap gap-1.5">
      {kindOf(d) === 'class' ? <Badge tone="peach">{t('Classe')}</Badge> : kindOf(d) === 'mine' ? <Badge tone="peach">{t('Personal')}</Badge> : <Badge>{t('Guia')}</Badge>}
      {d.old && <Badge tone="warn">{t('Històric')}</Badge>}
    </span>
  )
}

export default function Library() {
  const { t } = useTranslation()
  const study = useStudy()
  const [code, setCode] = useParam('modul')
  const [kind, setKind] = useParam('origen')
  const [query, setQuery] = useState('')
  const term = norm(useDeferredValue(query))
  const [conflicts, setConflicts] = useState(false)
  const open = study.conflicts.filter((c) => !c.resolution).length
  const browsing = !code && !kind && !term

  const results = useMemo(
    () => browsing ? [] : study.docs.filter((d) => (!code || d.code === code) && (!kind || kindOf(d) === kind))
      .map((d) => ({ d, parts: d.parts.filter((_, i) => indexOf(d)[i].includes(term)) })).filter((x) => x.parts.length),
    [study.docs, code, kind, term, browsing],
  )
  return (
    <>
      <PageHeader title={code ? study.moduleName(code) : t('Temari')}
        back={!browsing && <Button variant="ghost" size="sm" onClick={() => { setQuery(''); if (kind) setKind(''); if (code) setCode('') }}><ArrowLeft />{t('Tots els mòduls')}</Button>}
        actions={<>
          <Button onClick={() => setConflicts(true)}><Scale />{t('Contradiccions')}{open > 0 && <Badge tone="warn">{open}</Badge>}</Button>
          <Button asChild variant="primary"><Link to="/estudi/importa"><FilePlus2 />{t('Afegeix apunts')}</Link></Button>
        </>}>
        {browsing && t('Guies de repàs i els teus apunts, sempre al dispositiu.')}
      </PageHeader>

      <div className="mb-6 grid gap-3 sm:grid-cols-[1fr_12rem_12rem]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-soft" aria-hidden />
          <Input type="search" aria-label={t('Cerca dins del text')} placeholder={t('Cerca dins del text')} className="pl-10" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <Select aria-label={t('Mòdul')} value={code} onChange={(e) => setCode(e.target.value)} options={[['', t('Tots els mòduls')], ...study.moduleOptions]} />
        <Select aria-label={t('Procedència')} value={kind} onChange={(e) => setKind(e.target.value)} options={[['', t('Qualsevol origen')], ['mine', t('Apunts personals')], ['class', t('Grup classe')], ['guide', t('Guies i paquets')]]} />
      </div>

      {browsing ? <ModuleGrid study={study} /> : (
        <ul className="grid gap-3 md:grid-cols-2" aria-live="polite">
          {results.map(({ d, parts }) => (
            <li key={d.id}>
              <Link to="/estudi/temari/$id" params={{ id: d.id }} search={(term ? { apartat: parts[0].id } : {}) as never}
                className="flex h-full gap-4 rounded-card border border-line bg-surface p-4 transition-colors hover:border-field sm:p-5">
                <FileText className="mt-1 size-5 shrink-0 text-soft" aria-hidden />
                <span className="min-w-0">
                  <strong className="block font-display text-lg leading-snug">{d.title}</strong>
                  <span className="mt-1 mb-2 block text-sm text-soft">{study.moduleName(d.code) !== d.title && `${study.moduleName(d.code)} · `}{d.unit ? `${d.unit} · ` : ''}{d.version}</span>
                  <DocBadges d={d} />
                  {term ? <Snippet doc={d} part={parts[0].id} term={term} more={parts.length - 1} /> : <span className="mt-2 block text-sm text-soft">{t('{{count}} apartats', { count: d.parts.length })}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {!browsing && !results.length && (
        <Empty icon={Search} title={t('No hi ha resultats')} action={<Button asChild variant="primary"><Link to="/estudi/importa">{t('Afegeix apunts')}</Link></Button>}>{t('Prova amb una altra paraula o afegeix apunts propis.')}</Empty>
      )}
      {conflicts && <ConflictsDialog onClose={() => setConflicts(false)} />}
    </>
  )
}

function Snippet({ doc, part, term, more }: { doc: Doc; part: string; term: string; more: number }) {
  const { t } = useTranslation()
  const p = doc.parts.find((x) => x.id === part)
  const line = p?.body.split('\n').find((l) => norm(l).includes(term))
  return (
    <span className="mt-2 block text-sm">
      <strong className="font-semibold">{p?.title}</strong>
      {line && <span className="line-clamp-2 text-soft">{line}</span>}
      {more > 0 && <span className="text-soft">{t('i {{count}} apartats més', { count: more })}</span>}
    </span>
  )
}

export function ModuleGrid({ study }: { study: StudyContext }) {
  const { t } = useTranslation()
  const counts = useMemo(() => {
    const m = new Map<string, { q: number; d: number }>()
    for (const x of study.modules) m.set(x.code, { q: 0, d: 0 })
    for (const q of study.bank) if (study.isActive(q)) { const c = m.get(q.code); if (c) c.q++ }
    for (const d of study.docs) { const c = m.get(d.code); if (c) c.d++ }
    return m
  }, [study])
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {study.modules.map((m) => {
        const c = counts.get(m.code) || { q: 0, d: 0 }
        const only = c.d === 1 ? study.docs.find((d) => d.code === m.code) : undefined
        const body = (
          <>
            <span className="flex items-center justify-between gap-2"><Badge tone={c.q ? 'tint' : 'sunken'}>{m.code.length > 5 ? t('Centre') : m.code}</Badge>{m.year && <span className="text-xs font-semibold text-soft">{t(m.year)}</span>}</span>
            <strong className="font-display text-[1.05rem] leading-snug">{study.moduleName(m.code)}</strong>
            <span className="mt-auto text-sm text-soft">{c.q ? t('{{count}} preguntes', { count: c.q }) : t('Sense preguntes encara')}{c.d > 1 && ` · ${t('{{count}} documents', { count: c.d })}`}</span>
          </>
        )
        const cls = 'flex h-full min-h-32 flex-col gap-2 rounded-card border border-line bg-surface p-4 transition-colors hover:border-field sm:p-5'
        return (
          <li key={m.code}>
            {only
              ? <Link to="/estudi/temari/$id" params={{ id: only.id }} className={cls}>{body}</Link>
              : <Link to="/estudi/temari" search={{ modul: m.code } as never} className={cls}>{body}</Link>}
          </li>
        )
      })}
    </ul>
  )
}
