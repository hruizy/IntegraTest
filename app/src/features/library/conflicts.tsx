import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { attempt } from '@/app/lib'
import { useStudy } from '@/app/study'
import { Button, Callout, Disclosure, Field, Input, Select } from '@/components/ui/core'
import { askText, Dialog } from '@/components/ui/dialog'
import { put, remove } from '@/data/db'
import { check, uid } from '@/domain/text'

export function ConflictsDialog({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation()
  const study = useStudy()
  const options = study.docs.flatMap((d) => d.parts.map((p): [string, string] => [p.id, `${d.code} · ${d.title} ${d.version} · ${p.title}`]))
  const [a, setA] = useState(options[0]?.[0] || '')
  const [b, setB] = useState(options[1]?.[0] || '')
  const [reason, setReason] = useState('')
  return (
    <Dialog open onClose={onClose} title={t('Contradiccions')} description={t('Quan dues fonts no coincideixen, els apartats queden fora dels tests fins que ho aclareixis.')}>
      {study.conflicts.map((c) => (
        <Disclosure key={c.id} title={c.reason} open={!c.resolution && study.conflicts.length < 3}>
          <div className="space-y-3">
            {c.ids.map((id) => (
              <div key={id} className="rounded-xl bg-sunken p-3">
                <strong>{study.docOfPart(id)?.title} · {study.part(id)?.title}</strong>
                <div className="reading mt-1 max-h-48 overflow-auto text-sm">{study.part(id)?.body}</div>
              </div>
            ))}
            {c.resolution ? <Callout tone="good">{c.resolution}</Callout> : (
              <Button variant="primary" onClick={() => attempt(async () => {
                const text = await askText({ title: t('Quina versió s’aplica?'), body: t('Escriu la conclusió. Els dos apartats tornaran a estar disponibles.'), input: { label: t('Resolució') } })
                if (text) await put('conflicts', study.pid, { ...c, resolution: text })
              })}>{t('Resol la contradicció')}</Button>
            )}
            {c.resolution && <Button size="sm" variant="ghost" onClick={() => remove('conflicts', study.pid, c.id)}>{t('Treu del registre')}</Button>}
          </div>
        </Disclosure>
      ))}
      <Disclosure title={t('Registra una contradicció')} open={!study.conflicts.length}>
        <form className="space-y-3" onSubmit={(e) => {
          e.preventDefault()
          void attempt(async () => {
            check(a !== b && reason.trim(), 'Indica dues fonts diferents i el motiu.')
            await put('conflicts', study.pid, { id: uid(), ids: [a, b], reason: reason.trim(), resolution: '' })
            setReason('')
          })
        }}>
          <Field label={t('Primera font')}>{(id) => <Select id={id} value={a} onChange={(e) => setA(e.target.value)} options={options} />}</Field>
          <Field label={t('Segona font')}>{(id) => <Select id={id} value={b} onChange={(e) => setB(e.target.value)} options={options} />}</Field>
          <Field label={t('Què es contradiu?')}>{(id) => <Input id={id} value={reason} onChange={(e) => setReason(e.target.value)} />}</Field>
          <Button type="submit" variant="primary">{t('Bloqueja els dos apartats')}</Button>
        </form>
      </Disclosure>
    </Dialog>
  )
}
