import { Check, CloudAlert, Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { SaveState } from '@/app/autosave'
import { cn } from './ui/core'

export function SaveStatus({ state }: { state: SaveState }) {
  const { t } = useTranslation()
  const [Icon, text] = state === 'saved' ? [Check, t('Desat al dispositiu')] : state === 'saving' ? [Loader2, t('Desant…')] : [CloudAlert, t('No s’ha desat. Exporta una còpia.')]
  return <span role="status" className={cn('inline-flex items-center gap-1.5 text-sm text-soft', state === 'error' && 'font-semibold text-danger')}><Icon className="size-4 shrink-0" aria-hidden /><span className={cn(state !== 'error' && 'max-sm:sr-only')}>{text}</span></span>
}
