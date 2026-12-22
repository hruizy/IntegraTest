import { Link } from '@tanstack/react-router'
import { ArrowLeft, Download, ExternalLink } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { attempt, downloadText } from '@/app/lib'
import { useGo } from '@/app/param'
import { useOnline } from '@/app/shell'
import { useStudy } from '@/app/study'
import { Badge, Button, Callout, DataTable, Disclosure, PageHeader } from '@/components/ui/core'
import { confirm } from '@/components/ui/dialog'
import { SOURCES } from '@/domain/content'
import { extract } from '@/domain/extract'
import { check } from '@/domain/text'
import { account } from '../classroom/actions'
import { fetchManual, getCode, remoteReady } from '../classroom/remote'
import { setDraft } from '../library/actions'
import { SourceRef } from '../library/reader'

const LEGAL = [6, 7, 8, 9, 11, 31]
const CONSULT = [0, 2, 3, 11, 30, 31]
export default function Sources() {
  const { t } = useTranslation()
  const study = useStudy()
  const go = useGo()
  const online = useOnline()
  const member = !!account(study)
  const [busy, setBusy] = useState('')
  const manual = (i: number) => attempt(async () => {
    const [title, url, version, license, code] = SOURCES[i]
    if (!code || !(await confirm({ title: t('Vols baixar «{{title}}»?', { title }), body: t('Es descarrega del web de l’IOC. No s’hi envia cap apunt.'), action: t('Baixa’l') }))) return
    setBusy(code)
    try {
      const { blob, ...x } = await extract(new File([await fetchManual(getCode(study.pid), code)], `${code}.pdf`))
      setDraft({ blob, doc: { ...x, title, url, version, license: license || '', author: 'IOC · Departament d’Educació', code, unit: '', tags: '', old: false, extracted: structuredClone(x.parts) } })
      go('/estudi/importa')
    } finally { setBusy('') }
  })
  const manuals = SOURCES.map((s, i) => ({ s, i })).filter(({ s }) => s[4])
  return (
    <>
      <PageHeader title={t('Pla d’estudis i fonts')} back={<Button asChild size="sm" variant="ghost"><Link to="/perfil"><ArrowLeft />{t('Perfil i dades')}</Link></Button>}
        actions={<Button onClick={() => attempt(() => { check(SOURCES.length); downloadText(JSON.stringify({ sources: SOURCES, modules: study.modules, local: study.docs.map(({ id, title, author, hash, refs, version, license, date, code, url }) => ({ id, title, author, hash, refs, version, license, date, code, url })) }, null, 2), 'IntegraTest-inventari.json', 'application/json') })}><Download />{t('Exporta l’inventari')}</Button>}>
        {study.profile.settings.plan}
      </PageHeader>
      <div className="space-y-4">
        <Callout>{t('2.000 hores: 1.485 al centre i 515 d’estada a l’empresa. La distribució per cursos i l’optativa depenen del centre.')}</Callout>
        <Callout tone="warn">{t('Guies pròpies, sense revisió docent ni caràcter oficial. La cobertura és parcial: inclou els resultats d’aprenentatge i una mostra dels criteris, en síntesi catalana dels mínims estatals.')}</Callout>
        <Disclosure title={t('Manuals de l’IOC')} open>
          <p className="mb-3 text-[0.95rem] text-soft">{t('Sis PDF amb llicència CC BY-NC-SA 3.0 ES. Es desen només al teu dispositiu.')} {!member && t('Obre l’enllaç, desa el PDF i afegeix-lo des de Temari.')} {remoteReady && !member && t('Si entres al grup classe, els podràs baixar directament.')}</p>
          <ul className="divide-y divide-line">
            {manuals.map(({ s, i }) => (
              <li key={i} className="flex flex-wrap items-center gap-2 py-2.5"><span className="min-w-52 flex-1"><strong>{s[0]}</strong><br /><span className="text-sm text-soft">{study.moduleName(s[4] || '')} · {s[2]}</span></span>
                {study.docs.some((d) => d.url === s[1] && d.hasFile) && <Badge tone="good">{t('Al dispositiu')}</Badge>}
                {member && <Button size="sm" variant="tint" disabled={!!busy || !online} onClick={() => manual(i)}><Download />{busy === s[4] ? t('Baixant…') : t('Baixa i revisa')}</Button>}
                <Button size="sm" asChild><a href={s[1]} target="_blank" rel="noopener noreferrer"><ExternalLink />PDF</a></Button></li>
            ))}
          </ul>
        </Disclosure>
        <Disclosure title={t('Cobertura per mòdul')}>
          <DataTable caption={t('Cobertura per mòdul')} head={[t('Mòdul'), t('Centre + empresa'), t('RA'), t('Fonts'), t('Documents'), t('Preguntes')]}
            rows={study.modules.map((m) => [<Link key="l" to="/estudi/temari" search={{ modul: m.code } as never} className="font-medium text-brand underline underline-offset-3">{study.moduleName(m.code)}</Link>, `${m.hours} + ${m.work}`, m.ra.length, m.refs.length, study.docs.filter((d) => d.code === m.code).length, study.bank.filter((q) => q.code === m.code && study.isActive(q)).length])} />
        </Disclosure>
        <Disclosure title={t('Resultats d’aprenentatge')}>
          <div className="space-y-4">{study.modules.filter((m) => m.ra.length).map((m) => <section key={m.code}><h3 className="font-bold">{m.code} · {m.name}</h3><ul className="list-disc pl-5">{m.ra.map(([a, b]) => <li key={a}>{a}<span className="text-soft"> · {b}</span></li>)}</ul></section>)}</div>
        </Disclosure>
        <Disclosure title={t('Com hem interpretat les fonts')}>
          <div className="space-y-3 text-[0.95rem]">
            <p>F6 estableix el títol. F7 actualitza 0337, 0338, 0339, 0340, 0341, 0343 i 0017. F8 modifica l’estructura i la denominació del projecte, i F9 regula els mòduls comuns. F1 i F10 orienten la càrrega horària. F10 indica una modificació en tràmit en aquella edició. El Portal Jurídic no ha retornat el text consolidat i queda pendent confirmar les instruccions de 2026-27.</p>
            <p>Les UF anteriors i FOL/EIE no s’han convertit a RA ni a IPE. Del M05 antic només es pren vocabulari de comunicació amb i sense ajuda, present també a 0343. El pla de l’IOC no determina el vostre centre. L’Ordre ENS/162/2017 es conserva com a referència històrica.</p>
          </div>
        </Disclosure>
        <Disclosure title={`${t('Inventari i llicències')} · ${SOURCES.length}`}>
          <DataTable caption={t('Inventari i llicències')} head={[t('Font'), t('Versió'), t('Tractament'), t('Drets')]}
            rows={SOURCES.map((s, i) => [<SourceRef key={i} i={i} />, s[2], t(i === 32 ? 'Vigència pendent' : s[4] ? 'Crèdits verificats' : CONSULT.includes(i) ? 'Consulta' : 'Síntesi o índex'), s[3] || t(LEGAL.includes(i) ? 'Text normatiu · art. 13 TRLPI' : 'Sense permís de còpia comprovat')])} />
        </Disclosure>
        <Disclosure title={t('Fitxers i empremtes locals')}><DataTable caption={t('Fitxers i empremtes locals')} head={[t('Document'), t('Versió'), 'SHA-256']} rows={study.docs.map((d) => [d.title, d.version, <code key="h" className="text-xs break-all">{d.hash}</code>])} /></Disclosure>
      </div>
    </>
  )
}
