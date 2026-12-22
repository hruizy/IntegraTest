import { FilePlus2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { attempt } from '@/app/lib'
import { useGo } from '@/app/param'
import { useStudy } from '@/app/study'
import { Badge, Button, PageHeader } from '@/components/ui/core'
import { TEMPLATE_KINDS, templateDocument, TEMPLATES } from '@/domain/cases'
import { createNote } from '../documents/store'

export default function Templates() {
  const { t } = useTranslation()
  const { pid } = useStudy()
  const go = useGo()
  return (
    <>
      <PageHeader title={t('Plantilles professionals')}>{t('Cada plantilla crea un document editable que pots imprimir o desar en Word. Fes servir només casos ficticis.')}</PageHeader>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {TEMPLATES.map(([title, items], i) => (
          <li key={title} className="flex flex-col rounded-card border border-line bg-surface p-5">
            <p><Badge>{t(TEMPLATE_KINDS[i])}</Badge></p>
            <h2 className="mt-2 text-lg font-bold">{title}</h2>
            <p className="mt-1 mb-4 text-sm text-soft">{items.slice(0, 3).join(' · ')}</p>
            <Button className="mt-auto self-start" variant="tint" aria-label={`${t('Crea el document')} · ${title}`} onClick={() => attempt(async () => { const d = templateDocument(i); go(`/documents/nota/${await createNote(pid, d.title, d.html)}`) })}><FilePlus2 />{t('Crea el document')}</Button>
          </li>
        ))}
      </ul>
    </>
  )
}
