import { Link } from '@tanstack/react-router'
import { Clipboard, Download, NotebookPen, Package, QrCode } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { attempt, copy, download } from '@/app/lib'
import { useStudy } from '@/app/study'
import { Button, Card, PageHeader } from '@/components/ui/core'
import { Dialog } from '@/components/ui/dialog'
import { downloadOriginal, NoteDialog } from '../library/reader'

/** L’intercanvi amb la classe es fa amb fitxers, sense cap servidor. */
export default function Classroom() {
  const { t } = useTranslation()
  const [linking, setLinking] = useState(false)
  return (
    <>
      <PageHeader title={t('Grup classe')}>{t('Només es comparteix el que tries. Els resultats, les notes i els documents són sempre teus.')}</PageHeader>
      <Card className="mb-6">
        <h2 className="text-xl font-bold">{t('Comparteix amb fitxers')}</h2>
        <p className="mt-1">{t('Pots crear un paquet amb apunts, preguntes, recursos i dates, i enviar-lo pel canal que vulgueu.')}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button asChild variant="primary"><Link to="/perfil" search={{ apartat: 'copies' } as never}><Package />{t('Crea o importa un paquet')}</Link></Button>
          {!__PORTABLE__ && <Button onClick={() => setLinking(true)}><QrCode />{t('Enllaç i QR')}</Button>}
        </div>
      </Card>
      <Saved />
      {linking && <LinkDialog onClose={() => setLinking(false)} />}
    </>
  )
}

/** Materials de classe que venen de còpies de la versió 2. */
function Saved() {
  const { t } = useTranslation()
  const study = useStudy()
  const [note, setNote] = useState('')
  const docs = study.docs.filter((d) => d.group)
  const doc = study.doc(note)
  if (!docs.length) return null
  return (
    <section className="mt-9"><h2 className="mb-2.5 text-xl font-bold">{t('Desats al dispositiu')}</h2>
      <ul className="divide-y divide-line rounded-card border border-line bg-surface px-4">{docs.map((d) => (
        <li key={d.id} className="flex flex-wrap items-center gap-1 py-2"><Link to="/estudi/temari/$id" params={{ id: d.id }} className="flex min-h-11 min-w-52 flex-1 flex-col justify-center"><strong>{d.title}</strong><span className="text-sm text-soft">{d.version} · {d.author}</span></Link>
          <Button size="sm" variant="ghost" onClick={() => setNote(d.id)}><NotebookPen />{t('La meva nota')}</Button>
          <Button size="sm" variant="ghost" onClick={() => attempt(() => downloadOriginal(study.pid, d))}><Download />{t('Original')}</Button></li>
      ))}</ul>
      {doc && <NoteDialog d={doc} onClose={() => setNote('')} />}
    </section>
  )
}

function LinkDialog({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation()
  const [image, setImage] = useState('')
  const url = `${location.origin}${location.pathname}`
  useEffect(() => { void import('qrcode').then((m) => m.toDataURL(url, { margin: 2, width: 480, errorCorrectionLevel: 'M' })).then(setImage) }, [url])
  return (
    <Dialog open onClose={onClose} title={t('Enllaç i QR')} description={t('Obre l’aplicació en un altre dispositiu. Cada persona hi té les seves dades.')}
      footer={<><Button onClick={() => copy(url)}><Clipboard />{t('Copia l’enllaç')}</Button><Button variant="primary" disabled={!image} onClick={() => attempt(async () => download(await (await fetch(image)).blob(), 'IntegraTest-QR.png'))}><Download />{t('Desa el QR')}</Button></>}>
      {image && <img src={image} alt={t('Codi QR amb l’enllaç de l’aplicació')} className="mx-auto size-60 rounded-xl" />}<p className="text-center text-sm break-all text-soft">{url}</p>
    </Dialog>
  )
}
