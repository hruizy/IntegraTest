import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import ca from './ca.json'
import es from './es.json'

export type Lang = 'ca' | 'es'
const KEY = 'integratest3-idioma'
const stored = (): Lang => { try { return localStorage.getItem(KEY) === 'es' ? 'es' : 'ca' } catch { return 'ca' } }

// Les claus són els textos en català. ca.json només té els singulars.
void i18n.use(initReactI18next).init({
  lng: stored(),
  fallbackLng: false,
  supportedLngs: ['ca', 'es'],
  resources: { ca: { translation: ca }, es: { translation: es } },
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
  returnEmptyString: false,
})
export function setLang(lang: Lang) {
  localStorage.setItem(KEY, lang)
  document.documentElement.lang = lang
  void i18n.changeLanguage(lang)
}
document.documentElement.lang = i18n.language
export const locale = () => (i18n.language === 'es' ? 'es-ES' : 'ca-ES')
export default i18n
