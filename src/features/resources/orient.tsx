import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGo } from '@/app/param'
import { Badge, Button, Callout, Card, cn, Field, PageHeader, Select, Textarea } from '@/components/ui/core'
import { analyseSituation, AREAS, type Situation, suggest } from '@/domain/orient'
import { needs, offices, type Service, towns, where } from '@/domain/resources'
import { Emergency, presetFilters } from './directory'
import { PickButton, ServiceDialog, useServices } from './service'

const TOWN_OPTIONS = Object.entries(towns) as [string, string][]
export default function Orient() {
  const { t } = useTranslation()
  const go = useGo()
  // El text només viu en aquesta pantalla. No es desa ni surt a la URL.
  const [text, setText] = useState('')
  const [town, setTown] = useState('')
  const [ctx, setCtx] = useState<Situation | null>(null)
  const [show, setShow] = useState(false)
  const step = !ctx ? 0 : show ? 2 : 1
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={[t('Què està passant?'), t('Confirma què cal treballar'), t('Proposta per contrastar')][step]}
        back={step > 0 && <Button size="sm" variant="ghost" onClick={() => (step === 2 ? setShow(false) : setCtx(null))}><ArrowLeft />{t('Enrere')}</Button>}>
        {[t('Descriu la situació sense noms, adreces ni dades identificatives. El text es processa al dispositiu i no es desa.'), t('Marca les prioritats. No es decideix l’accés a cap prestació.'), t('Revisa a qui s’adreça cada servei abans de triar.')][step]}
      </PageHeader>
      {step === 0 && (
        <Card className="space-y-4">
          <Field label={t('Situació')}>{(id) => <Textarea id={id} autoComplete="off" className="min-h-36" value={text} onChange={(e) => setText(e.target.value)} />}</Field>
          <Field label={t('Municipi')}>{(id) => <Select id={id} value={town} onChange={(e) => setTown(e.target.value)} options={[['', t('Detecta’l al text')], ...TOWN_OPTIONS]} />}</Field>
          <div className="flex flex-wrap justify-between gap-2">
            <Button variant="ghost" onClick={() => setText('Dona amb dos fills, sense feina i amb dificultats per pagar el lloguer a Blanes.')}>{t('Prova un exemple')}</Button>
            <Button variant="primary" onClick={() => setCtx(analyseSituation(text, town))}>{t('Continua')}<ArrowRight /></Button>
          </div>
          <p className="text-sm text-soft">{t('Es busquen paraules clau. Pot no entendre negacions ni urgències.')}</p>
        </Card>
      )}
      {step === 1 && ctx && (
        <Card className="space-y-5">
          <Field label={t('Municipi')}>{(id) => <Select id={id} value={ctx.town} onChange={(e) => setCtx({ ...ctx, town: e.target.value })} options={[['', t('Tria un municipi')], ...TOWN_OPTIONS]} />}</Field>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">{t('Necessitats')}</legend>
            <AreaPicker value={ctx.areas} onChange={(areas) => setCtx({ ...ctx, areas })} />
          </fieldset>
          <Button variant="primary" className="w-full sm:w-auto" disabled={!ctx.town} onClick={() => setShow(true)}>{t('Mostra els serveis')}<ArrowRight /></Button>
        </Card>
      )}
      {step === 2 && ctx && <Route ctx={ctx} footer={<Button onClick={() => { presetFilters({ town: ctx.town }); go('/recursos/directori') }}>{t('Tot el directori de {{town}}', { town: towns[ctx.town] })}</Button>} />}
      {step < 2 && <div className="mt-5"><Emergency /></div>}
    </div>
  )
}
export function AreaPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-wrap gap-2">
      {AREAS.map((a) => {
        const on = value.includes(a.key)
        return <button key={a.key} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== a.key) : [...value, a.key])} className={cn('min-h-11 rounded-full border px-4 font-medium', on ? 'border-brand bg-brand text-on-brand' : 'border-line bg-surface hover:border-field')}>{t(a.title)}</button>
      })}
    </div>
  )
}

/** Recorregut de serveis per necessitat. Des d’un cas, permet afegir-los al pla. */
export function Route({ ctx, footer, action }: { ctx: Situation; footer?: React.ReactNode; action?: (r: Service) => React.ReactNode }) {
  const { t } = useTranslation()
  const all = useServices()
  const [open, setOpen] = useState('')
  const office = offices(ctx.town)
  const item = (r: Service) => (
    <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface p-4">
      <div className="min-w-56 flex-1"><Badge>{where(r)}</Badge><h3 className="mt-1 font-bold"><button type="button" className="text-left underline-offset-4 hover:underline" onClick={() => setOpen(r.id)}>{r.title}</button></h3><p className="text-sm text-soft">{r.who}</p></div>
      {action ? action(r) : <PickButton r={r} size="sm" />}
    </li>
  )
  return (
    <div className="space-y-6">
      {ctx.areas.includes('proteccio') && <Callout tone="bad">{t('Si hi ha perill immediat, truca al 112. Comprova primer que sigui segur parlar.')}</Callout>}
      {office && <section><h2 className="mb-2 text-lg font-bold">{t('Primera valoració a {{town}}', { town: towns[ctx.town] })}</h2><ul>{item(office)}</ul></section>}
      {AREAS.filter((a) => ctx.areas.includes(a.key)).map((a) => {
        const list = suggest(ctx, a.key, all)
        return (
          <section key={a.key}>
            <h2 className="mb-2 text-lg font-bold">{t(a.title)}</h2>
            {list.length ? <ul className="space-y-2">{list.map(item)}</ul> : <Callout>{t('Cap coincidència específica. Consulta Serveis Socials.')} <span className="text-soft">({t(needs[a.key])})</span></Callout>}
          </section>
        )
      })}
      <Callout>{t('Acorda amb la persona el següent pas i la data de seguiment. L’ordre és orientatiu.')}</Callout>
      {footer}
      {open && <ServiceDialog id={open} onClose={() => setOpen('')} onOpen={setOpen} extra={action} />}
    </div>
  )
}
