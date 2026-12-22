import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useStudy } from '@/app/study'
import art from '@/assets/cali.png'
import { cn } from '@/components/ui/core'

const MESSAGES: [string, string[]][] = [
  ['/estudi/temari', ['Obre un apartat per practicar només aquell contingut.', 'A Temari pots cercar una paraula dins dels apunts.']],
  ['/estudi/test', ['Som-hi! Una pregunta cada vegada.', 'Pots començar amb un test curt.']],
  ['/estudi/repas', ['Gira una targeta després d’intentar recordar-ne la resposta.']],
  ['/estudi/resultats', ['Des dels resultats pots repetir les preguntes fallades.']],
  ['/estudi/classe', ['Les anotacions personals es queden al teu perfil.']],
  ['/practica/casos', ['Tria una pregunta oberta i dona espai a la resposta.', 'Què voldria decidir la persona del cas?']],
  ['/practica/plantilles', ['Pots adaptar cada plantilla a l’encàrrec.']],
  ['/recursos', ['Pots preparar un full de contactes amb les fitxes que seleccionis.', 'Abans de derivar, confirma el primer pas amb el servei.']],
  ['/documents/corrector', ['Revisa el sentit de la frase abans d’acceptar un canvi.']],
]
const PET = ['Gràcies per la carícia!', 'Quin caliu!', 'Una abraçada de capibara.']

/** La capibara. Parla poc: un consell en arribar a cada secció (al mòbil, només si la toques, per no tapar res). */
export function Cali({ path }: { path: string }) {
  const { t } = useTranslation()
  const { profile: { settings } } = useStudy()
  const [message, setMessage] = useState('')
  const [hug, setHug] = useState(0)
  const tip = useRef('')
  const seen = useRef(new Map<string, number>())
  const last = useRef('')

  useEffect(() => {
    const found = MESSAGES.find(([k]) => path.startsWith(k))
    if (last.current === (found?.[0] || '')) return
    last.current = found?.[0] || ''
    tip.current = ''
    setMessage('')
    if (!found || settings.caliQuiet) return
    const n = seen.current.get(found[0]) || 0
    if (n >= found[1].length) return
    seen.current.set(found[0], n + 1)
    if (!matchMedia('(min-width: 64rem)').matches) { tip.current = found[1][n]; return }
    const show = setTimeout(() => setMessage(found[1][n]), 900)
    return () => clearTimeout(show)
  }, [path, settings.caliQuiet])
  useEffect(() => {
    if (!message) return
    const hide = setTimeout(() => setMessage(''), 6500)
    return () => clearTimeout(hide)
  }, [message])

  // Als editors hi ha eines a la part inferior.
  if (settings.caliHide || /^\/documents\/(nota|dibuix)/.test(path)) return null
  return (
    <aside aria-label="Cali" className="cali no-print pointer-events-none fixed right-3 bottom-[calc(4.6rem+env(safe-area-inset-bottom))] z-20 flex items-end gap-2 lg:right-6 lg:bottom-4">
      <p role="status" className={cn('mb-3 max-w-56 rounded-2xl rounded-br-sm border border-line bg-surface px-3.5 py-2 text-sm shadow-lg transition-opacity', message ? 'opacity-100' : 'invisible opacity-0')}>{message && t(message)}</p>
      <button type="button" aria-label={t('Fes una carícia a la Cali')} className="pointer-events-auto relative rounded-2xl"
        onClick={() => { setMessage(tip.current || PET[hug % PET.length]); tip.current = ''; setHug((n) => n + 1) }}>
        <img key={hug} src={art} alt="" className="h-10 w-auto origin-bottom lg:h-16" style={hug && !settings.caliStill ? { animation: 'cuddle .75s ease-in-out' } : undefined} />
        {hug > 0 && <span key={`h${hug}`} aria-hidden className="absolute -top-2 -right-1 text-2xl text-[#b43e54] opacity-0" style={settings.caliStill ? undefined : { animation: 'heart 1.1s ease-out' }}>♥</span>}
      </button>
    </aside>
  )
}
export const caliArt = art
