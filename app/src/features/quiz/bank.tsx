import { EllipsisVertical, FileInput, Flag, OctagonAlert, Search, Trash2, Users } from 'lucide-react'
import { useDeferredValue, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { attempt } from '@/app/lib'
import { useGo, useParam } from '@/app/param'
import { useStudy } from '@/app/study'
import { Badge, Button, Disclosure, Empty, Input, PageHeader, Segmented, Select, type Tone } from '@/components/ui/core'
import { askText } from '@/components/ui/dialog'
import { Menu } from '@/components/ui/menu'
import { norm } from '@/domain/text'
import type { Question, QuestionState } from '@/domain/types'
import { setProposal } from '../classroom/proposal'
import { remoteReady } from '../classroom/remote'
import { holdQuestion, toggleFlag } from './actions'
import { Explain } from './explain'
import { ImportDialog, QuestionEditor } from './question-tools'

export const STATES: Record<QuestionState, [string, Tone]> = { active: ['Activa', 'good'], pending: ['Pendent', 'warn'], hold: ['Amb incidència', 'bad'], retired: ['Descartada', 'sunken'] }

export default function Bank() {
  const { t } = useTranslation()
  const study = useStudy()
  const go = useGo()
  const [state, setState] = useParam('estat')
  const [code, setCode] = useParam('modul')
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(30)
  const [importing, setImporting] = useState(false)
  const [editing, setEditing] = useState<Question | null>(null)
  const term = norm(useDeferredValue(query))
  const list = useMemo(() => study.bank.filter((q) => (!code || q.code === code) && (!state || q.state === state) && (!term || norm(`${q.ask} ${q.topic}`).includes(term))), [study.bank, code, state, term])
  const pending = study.bank.filter((q) => q.state === 'pending').length

  return (
    <>
      <PageHeader title={t('Banc de preguntes')} actions={<Button onClick={() => setImporting(true)}><FileInput />{t('Importa')}</Button>}>
        {t('Les preguntes importades no entren als tests fins que les revises.')}
      </PageHeader>
      <Segmented className="mb-3" label={t('Estat')} value={state} onChange={(v) => { setState(v); setLimit(30) }}
        options={[['', t('Totes')], ['active', t('Actives')], ['pending', `${t('Pendents')}${pending ? ` · ${pending}` : ''}`], ['hold', t('Amb incidència')], ['retired', t('Descartades')]]} />
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_16rem]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-soft" aria-hidden />
          <Input type="search" className="pl-10" aria-label={t('Cerca una pregunta')} placeholder={t('Cerca una pregunta')} value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <Select aria-label={t('Mòdul')} value={code} onChange={(e) => setCode(e.target.value)} options={[['', t('Tots els mòduls')], ...study.moduleOptions]} />
      </div>
      <p className="mb-3 text-sm text-soft" role="status">{t('{{count}} preguntes', { count: list.length })}</p>
      {!list.length && <Empty title={t('No hi ha preguntes amb aquests filtres')} action={<Button onClick={() => go('/estudi/test')}>{t('Prepara preguntes des d’un test')}</Button>} />}
      <div className="space-y-2">
        {list.slice(0, limit).map((q) => (
          <Disclosure key={q.id} title={<span className="block"><span className="mb-1 flex flex-wrap gap-1.5"><Badge tone={STATES[q.state][1]}>{t(STATES[q.state][0])}</Badge><Badge tone="sunken">{q.code.length > 5 ? study.moduleName(q.code) : q.code}</Badge>{study.flags.includes(q.id) && <Flag className="size-4 fill-current text-danger" aria-label={t('Marcada')} />}</span><span className="font-medium">{q.ask}</span></span>}>
            <Explain q={q} />
            <div className="mt-4 flex gap-2">
              <Button variant="primary" onClick={() => setEditing(q)}>{q.state === 'pending' ? t('Revisa i activa') : t('Edita')}</Button>
              <Menu trigger={<Button size="icon" aria-label={t('Més opcions')}><EllipsisVertical /></Button>} items={[
                { label: study.flags.includes(q.id) ? t('Treu la marca') : t('Marca'), icon: Flag, onSelect: () => void attempt(() => toggleFlag(study, q.id)) },
                { label: t('Informa d’una incidència'), icon: OctagonAlert, onSelect: () => void attempt(async () => {
                  const reason = await askText({ title: t('Quin dubte tens?'), body: t('La pregunta quedarà suspesa al banc i fora de la puntuació.'), input: { label: t('Motiu'), value: t('Possible ambigüitat') } })
                  if (reason) await holdQuestion(study, q.id, 'hold', reason)
                }) },
                remoteReady && study.isActive(q) && { label: t('Proposa-la al grup'), icon: Users, onSelect: () => {
                  const { ask, topic, quote, goal, version, level, opts, key } = q
                  setProposal({ kind: 'question', content: { ask, topic, quote, goal, code: q.code, version, level, opts, key, source: study.doc(q.doc)?.hash || '', section: study.part(q.part)?.title || '' } })
                  go('/estudi/classe', { proposta: '1' })
                } },
                q.state !== 'retired' && { label: t('Descarta'), icon: Trash2, danger: true, onSelect: () => void attempt(() => holdQuestion(study, q.id, 'retired', 'Descartada')) },
              ]} />
            </div>
          </Disclosure>
        ))}
      </div>
      {list.length > limit && <Button className="mt-4 w-full" onClick={() => setLimit(limit + 30)}>{t('Mostra’n més')}</Button>}
      {importing && <ImportDialog onClose={() => setImporting(false)} />}
      {editing && <QuestionEditor question={editing} onClose={() => setEditing(null)} />}
    </>
  )
}
