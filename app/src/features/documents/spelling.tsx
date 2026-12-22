import { ClipboardCopy, Plus, SpellCheck, Undo2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { attempt, copy } from '@/app/lib'
import { useStudy } from '@/app/study'
import { Badge, Button, Callout, Card, Disclosure, Input, PageHeader, Textarea } from '@/components/ui/core'
import { db } from '@/data/db'
import { canon, type Issue } from '@/domain/spelling'
import { check } from '@/domain/text'
import { checkSpelling } from './spelling-client'
import { getSpellingText, setSpellingText } from './spelling-store'

const keyOf = (q: Issue) => `${q.start}:${q.raw}:${q.type}`
export default function Spelling() {
  const { t } = useTranslation()
  const { pid, profile } = useStudy()
  const dictionary = profile.dictionary
  const [text, setText] = useState(getSpellingText)
  const [issues, setIssues] = useState<Issue[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [undo, setUndo] = useState<string[]>([])
  const [term, setTerm] = useState('')
  const ignored = useRef(new Set<string>())
  const area = useRef<HTMLTextAreaElement>(null)
  const latest = useRef(text)
  const write = (value: string) => { latest.current = value; setText(value); setSpellingText(value) }
  const review = (value: string, words = dictionary) => attempt(async () => {
    check(value.trim(), 'Escriu o enganxa un text.')
    setBusy(true)
    try {
      const [found] = await checkSpelling([value], words)
      if (latest.current === value) setIssues(found.filter((q) => !ignored.current.has(keyOf(q))))
    } finally { setBusy(false) }
  })
  // biome-ignore lint/correctness/useExhaustiveDependencies: només en obrir amb un text preparat
  useEffect(() => { if (text.trim()) void review(text) }, [])
  const q = issues?.[0]
  const apply = (s: string) => {
    if (!q) return
    setUndo([...undo.slice(-59), text])
    const next = text.slice(0, q.start) + s + text.slice(q.end)
    // Els avisos ignorats després del canvi es desplacen.
    const shift = s.length - q.raw.length
    ignored.current = new Set([...ignored.current].map((k) => { const [n, ...r] = k.split(':'); return [Number(n) > q.start ? Number(n) + shift : n, ...r].join(':') }))
    write(next)
    void review(next)
  }
  const save = (words: string[]) => attempt(async () => { await db.profiles.update(pid, { dictionary: words }); if (issues) await review(text, words) })
  const add = (word: string) => attempt(async () => {
    const w = canon(word.trim())
    check(/^[\p{L}·]+$/u.test(w), 'Afegeix una paraula sense espais.')
    await save([...new Set([...dictionary, w])])
    setTerm('')
  })
  const words = (text.match(/[\p{L}·]+/gu) || []).length
  return (
    <>
      <PageHeader title={t('Corrector de català')}>{t('Ortografia i algunes regles de gramàtica i puntuació. El text no surt del dispositiu.')}</PageHeader>
      <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <Textarea ref={area} aria-label={t('Text per revisar')} placeholder={t('Escriu o enganxa un text.')} lang="ca" spellCheck={false} className="min-h-72 rounded-card p-5 text-[1.05rem]" value={text} onChange={(e) => { write(e.target.value); setIssues(null); setUndo([]); ignored.current.clear() }} />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button variant="primary" disabled={busy || !text.trim()} onClick={() => { ignored.current.clear(); void review(text) }}><SpellCheck />{busy ? t('Revisant…') : t('Revisa el text')}</Button>
            <Button disabled={!undo.length} onClick={() => { const last = undo[undo.length - 1]; setUndo(undo.slice(0, -1)); write(last); void review(last) }}><Undo2 />{t('Desfés')}</Button>
            <Button disabled={!text} onClick={() => attempt(() => copy(text))}><ClipboardCopy />{t('Copia')}</Button>
            <span className="ml-auto text-sm text-soft">{t('{{count}} paraules', { count: words })}</span>
          </div>
        </div>
        <div className="space-y-4">
          <div role="status">
            {q ? (
              <Card className="space-y-3">
                <p className="flex items-center justify-between gap-2"><Badge tone="peach">{t(q.type)}</Badge><span className="text-sm text-soft">{t('{{count}} avisos', { count: issues?.length || 0 })}</span></p>
                <p className="text-lg">…{text.slice(Math.max(0, q.start - 45), q.start)}<mark className="rounded bg-peach px-1 text-on-peach">{q.raw}</mark>{text.slice(q.end, q.end + 45)}…</p>
                <p className="text-soft">{t(q.reason)}</p>
                <div className="flex flex-wrap gap-2">{q.alternatives.map((s) => <Button key={s} variant="primary" onClick={() => apply(s)}>{s === s.trim() ? s : `«${s}»`}</Button>)}</div>
                <div className="flex flex-wrap gap-2 border-t border-line pt-3">
                  <Button size="sm" onClick={() => { ignored.current.add(keyOf(q)); setIssues((x) => x?.slice(1) || null) }}>{t('Ignora')}</Button>
                  {q.dictionary && <Button size="sm" onClick={() => add(q.raw)}><Plus />{t('Afegeix al diccionari')}</Button>}
                  <Button size="sm" variant="ghost" onClick={() => { area.current?.focus(); area.current?.setSelectionRange(q.start, q.end) }}>{t('Troba’l al text')}</Button>
                </div>
              </Card>
            ) : issues ? <Callout tone="good">{t('Cap avís pendent. La revisió automàtica és parcial: rellegeix el text.')}</Callout> : <Callout>{t('Els avisos apareixeran aquí, un a un.')}</Callout>}
          </div>
          <Disclosure title={`${t('El meu diccionari')} · ${dictionary.length}`}>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void add(term) }}><Input aria-label={t('Paraula nova')} placeholder={t('Paraula nova')} value={term} onChange={(e) => setTerm(e.target.value)} /><Button type="submit" size="icon" aria-label={t('Afegeix')}><Plus /></Button></form>
            <ul className="mt-3 flex flex-wrap gap-2">{dictionary.map((w) => <li key={w}><button type="button" aria-label={t('Treu «{{title}}»', { title: w })} onClick={() => save(dictionary.filter((x) => x !== w))} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-sunken px-3 text-sm">{w}<X className="size-3.5" aria-hidden /></button></li>)}</ul>
          </Disclosure>
        </div>
      </div>
    </>
  )
}
