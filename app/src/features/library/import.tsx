import { Link } from '@tanstack/react-router'
import { ArrowLeft, FileUp, Loader2 } from 'lucide-react'
import { type DragEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { attempt } from '@/app/lib'
import { useGo, useParam } from '@/app/param'
import { useStudy } from '@/app/study'
import { Button, Callout, Card, Check, cn, Disclosure, Field, Input, PageHeader, Select, Textarea } from '@/components/ui/core'
import { extract } from '@/domain/extract'
import { commitDraft, type Draft, getDraft, setDraft } from './actions'

const ACCEPT = '.pdf,.docx,.pptx,.md,.markdown,.txt,.jpg,.jpeg,.png,.webp'

/** Els avisos per apartat porten el títol al davant. Es desen en català i es tradueixen en mostrar-los. */
const SUFFIXES = ['sense text. Pot requerir OCR.', '· comprova caràcters, taules i ordre.']
function warning(w: string, t: (k: string) => string) {
  const end = SUFFIXES.find((x) => w.endsWith(x))
  return end ? w.slice(0, -end.length) + t(end) : t(w)
}

export default function Import() {
  const { t } = useTranslation()
  const study = useStudy()
  const go = useGo()
  const [target] = useParam('per')
  const [draft, set] = useState<Draft | null>(getDraft)
  const [paste, setPaste] = useState('')
  const [busy, setBusy] = useState(false)
  const [over, setOver] = useState(false)
  const update = (patch: Partial<Draft['doc']>) => set((d) => d && { ...d, doc: { ...d.doc, ...patch } })

  const read = (file: File) => attempt(async () => {
    setBusy(true)
    try {
      const { blob, ...x } = await extract(file)
      set({ blob, share: target === 'classe', doc: { ...x, extracted: structuredClone(x.parts), code: '0337', unit: '', tags: '', author: '', version: '1', url: '', license: 'Privat', old: false } })
      window.scrollTo(0, 0)
    } finally { setBusy(false) }
  })
  const cancel = () => { setDraft(null); set(null) }

  if (!draft)
    return (
      <>
        <PageHeader title={t('Afegeix apunts')} back={<Button variant="ghost" size="sm" asChild><Link to="/estudi/temari"><ArrowLeft />{t('Temari')}</Link></Button>}>
          {t('El text s’extreu al dispositiu i el podràs revisar abans de desar-lo. No s’envia enlloc.')}
        </PageHeader>
        <div className="grid gap-5 lg:grid-cols-2">
          <label onDragOver={(e: DragEvent) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)}
            onDrop={(e: DragEvent) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f) void read(f) }}
            className={cn('flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-card border-2 border-dashed border-field/60 p-6 text-center transition-colors focus-within:outline-3 focus-within:outline-(--focus) hover:bg-sunken', over && 'border-brand bg-tint')}>
            {busy ? <Loader2 className="mb-3 size-9 animate-spin text-brand" aria-hidden /> : <FileUp className="mb-3 size-9 text-brand" aria-hidden />}
            <strong className="font-display text-lg">{busy ? t('Llegint el document…') : t('Tria un fitxer o arrossega’l aquí')}</strong>
            <span className="mt-1 text-sm text-soft">{t('PDF, DOCX, PPTX, TXT, Markdown o imatge. Fins a 20 MiB.')}</span>
            <input type="file" accept={ACCEPT} className="sr-only" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void read(f) }} />
          </label>
          <Card>
            <Field label={t('O enganxa el text')} hint={t('Comença cada apartat amb # i un títol.')}>
              {(id) => <Textarea id={id} value={paste} onChange={(e) => setPaste(e.target.value)} className="min-h-44" placeholder={'# Apartat 1\n…'} />}
            </Field>
            <Button className="mt-3" variant="primary" disabled={!paste.trim() || busy} onClick={() => read(new File([paste], 'Apunts.md'))}>{t('Revisa el text')}</Button>
          </Card>
        </div>
        <p className="mt-4 text-sm text-soft">{t('Els escanejos i les imatges no inclouen reconeixement de text: caldrà transcriure’ls.')}</p>
      </>
    )

  const { doc } = draft
  const duplicate = study.docs.find((a) => a.hash === doc.hash)
  return (
    <form onSubmit={(e) => {
      e.preventDefault()
      void attempt(async () => {
        const r = await commitDraft(study, draft)
        const share = draft.share
        cancel()
        toast.success(r.conflicts ? t('Desat. Hi ha possibles contradiccions per revisar.') : t('Document desat.'))
        if (share) go('/estudi/classe', { comparteix: r.id })
        else go(`/estudi/temari/${r.id}`)
      })
    }}>
      <PageHeader title={t('Revisa el text extret')} back={<Button variant="ghost" size="sm" onClick={cancel}><ArrowLeft />{t('Tria un altre fitxer')}</Button>}>
        {t('Corregeix el que calgui. Les preguntes citaran aquest text.')}
      </PageHeader>
      <div className="space-y-4">
        {duplicate && <Callout tone="warn">{t('Ja tens aquest fitxer com a «{{title}}». Desa’l només si és una versió nova.', { title: duplicate.title })}</Callout>}
        {!!doc.warnings?.length && <Callout tone="warn"><ul>{doc.warnings.slice(0, 8).map((w) => <li key={w}>{warning(w, t)}</li>)}</ul></Callout>}
        <Card className="grid gap-4 sm:grid-cols-2">
          <Field label={t('Títol')}>{(id) => <Input id={id} required value={doc.title} onChange={(e) => update({ title: e.target.value })} />}</Field>
          <Field label={t('Mòdul')}>{(id) => <Select id={id} value={doc.code} onChange={(e) => update({ code: e.target.value })} options={study.moduleOptions} />}</Field>
          <Disclosure title={t('Més dades')} className="sm:col-span-2" open={!!duplicate}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('Versió o data')}>{(id) => <Input id={id} required value={doc.version} onChange={(e) => update({ version: e.target.value })} />}</Field>
              <Field label={t('Unitat')}>{(id) => <Input id={id} value={doc.unit} onChange={(e) => update({ unit: e.target.value })} />}</Field>
              <Field label={t('Autoria')}>{(id) => <Input id={id} value={doc.author} onChange={(e) => update({ author: e.target.value })} />}</Field>
              <Field label={t('Etiquetes')}>{(id) => <Input id={id} value={doc.tags} onChange={(e) => update({ tags: e.target.value })} />}</Field>
              <Field label={t('Adreça d’origen')}>{(id) => <Input id={id} value={doc.url || ''} onChange={(e) => update({ url: e.target.value })} />}</Field>
              <Field label={t('Llicència')}>{(id) => <Input id={id} value={doc.license} onChange={(e) => update({ license: e.target.value })} />}</Field>
              <Check label={t('És material antic')} hint={t('Es marcarà com a històric.')} checked={!!doc.old} onChange={(e) => update({ old: e.target.checked })} />
            </div>
          </Disclosure>
        </Card>
        {doc.parts.map((p, i) => (
          <Card key={p.id} className="space-y-3">
            <Input aria-label={t('Títol de l’apartat {{n}}', { n: i + 1 })} className="font-semibold" value={p.title} onChange={(e) => update({ parts: doc.parts.map((x) => (x.id === p.id ? { ...x, title: e.target.value } : x)) })} />
            <Textarea aria-label={t('Text de l’apartat {{n}}', { n: i + 1 })} className="min-h-40" value={p.body} onChange={(e) => update({ parts: doc.parts.map((x) => (x.id === p.id ? { ...x, body: e.target.value } : x)) })} />
          </Card>
        ))}
      </div>
      <div data-bar className="sticky bottom-20 z-10 mt-5 flex justify-end gap-2 rounded-2xl border border-line bg-surface/95 p-2 shadow-lg backdrop-blur-md lg:bottom-4">
        <Button type="button" onClick={cancel}>{t('Cancel·la')}</Button>
        <Button type="submit" variant="primary">{t('Desa al temari')}</Button>
      </div>
    </form>
  )
}
