import { BookOpen, Compass, FileText, HeartHandshake, House, type LucideIcon } from 'lucide-react'

export interface Section { to: string; label: string; icon: LucideIcon; tabs?: [to: string, label: string][] }

export const SECTIONS: Section[] = [
  { to: '/', label: 'Inici', icon: House },
  {
    to: '/estudi', label: 'Estudi', icon: BookOpen,
    tabs: [
      ['/estudi/temari', 'Temari'], ['/estudi/test', 'Crea un test'], ['/estudi/repas', 'Repàs i agenda'],
      ['/estudi/resultats', 'Resultats'], ['/estudi/banc', 'Banc'], ['/estudi/classe', 'Grup classe'],
    ],
  },
  { to: '/practica', label: 'Pràctica', icon: HeartHandshake, tabs: [['/practica/casos', 'Casos pràctics'], ['/practica/plantilles', 'Plantilles']] },
  { to: '/recursos', label: 'Recursos', icon: Compass, tabs: [['/recursos/directori', 'Directori'], ['/recursos/orienta', 'Orienta una situació'], ['/recursos/mapa', 'Mapa'], ['/recursos/vigencia', 'Vigència']] },
  { to: '/documents', label: 'Documents', icon: FileText, tabs: [['/documents/fitxers', 'Els meus fitxers'], ['/documents/corrector', 'Corrector']] },
]
export const inSection = (path: string, to: string) => (to === '/' ? path === '/' : path === to || path.startsWith(`${to}/`))
