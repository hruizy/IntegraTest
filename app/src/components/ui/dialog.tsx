import { X } from 'lucide-react'
import { AlertDialog, Dialog as D } from 'radix-ui'
import { type ReactNode, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, cn, Input } from './core'

const overlay = 'fixed inset-0 z-50 bg-scrim data-[state=open]:animate-in data-[state=open]:fade-in data-[state=closed]:animate-out data-[state=closed]:fade-out'
const panel =
  'fixed z-50 flex flex-col bg-surface text-ink shadow-2xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out ' +
  'inset-x-0 bottom-0 max-h-[92dvh] rounded-t-3xl data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom ' +
  'sm:inset-auto sm:top-1/2 sm:left-1/2 sm:w-[min(44rem,94vw)] sm:max-h-[88dvh] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:data-[state=open]:zoom-in-95 sm:data-[state=open]:slide-in-from-bottom-4'

/** Finestra al centre en escriptori i full inferior al mòbil. */
export function Dialog({ open, onClose, title, description, children, footer, wide }: {
  open: boolean; onClose: () => void; title: ReactNode; description?: ReactNode; children?: ReactNode; footer?: ReactNode; wide?: boolean
}) {
  const { t } = useTranslation()
  return (
    <D.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <D.Portal>
        <D.Overlay className={overlay} />
        <D.Content className={cn(panel, wide && 'sm:w-[min(60rem,95vw)]')} {...(description ? {} : { 'aria-describedby': undefined })}>
          <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3 sm:px-7 sm:pt-6">
            <div className="min-w-0">
              <D.Title className="text-xl font-bold sm:text-2xl">{title}</D.Title>
              {description && <D.Description className="mt-1 text-soft">{description}</D.Description>}
            </div>
            <D.Close asChild><Button variant="ghost" size="icon" aria-label={t('Tanca')} className="-mt-1 -mr-2"><X /></Button></D.Close>
          </div>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 pb-6 sm:px-7">{children}</div>
          {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-7">{footer}</div>}
        </D.Content>
      </D.Portal>
    </D.Root>
  )
}

interface Ask { title: string; body?: string; action?: string; danger?: boolean; input?: { label: string; value?: string } }
type Pending = Ask & { resolve: (v: string | boolean | null) => void }
let emit: ((p: Pending) => void) | null = null

/** Substitueix confirm(). */
export const confirm = (ask: Ask) => new Promise<boolean>((ok) => emit?.({ ...ask, resolve: (v) => ok(v !== null && v !== false) }))
/** Substitueix prompt(). Retorna null si es cancel·la o queda buit. */
export const askText = (ask: Ask & { input: { label: string; value?: string } }) =>
  new Promise<string | null>((ok) => emit?.({ ...ask, resolve: (v) => ok(typeof v === 'string' && v.trim() ? v.trim() : null) }))

export function AskHost() {
  const { t } = useTranslation()
  const [p, setP] = useState<Pending | null>(null)
  const [value, setValue] = useState('')
  useEffect(() => {
    emit = (next) => { setValue(next.input?.value || ''); setP(next) }
    return () => { emit = null }
  }, [])
  const done = (v: string | boolean | null) => { p?.resolve(v); setP(null) }
  return (
    <AlertDialog.Root open={!!p} onOpenChange={(o) => !o && done(null)}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className={cn(overlay, 'z-[60]')} />
        <AlertDialog.Content className={cn(panel, 'z-[60] sm:w-[min(28rem,94vw)]')} {...(p?.body ? {} : { 'aria-describedby': undefined })}>
          <form className="p-6" onSubmit={(e) => { e.preventDefault(); done(p?.input ? value : true) }}>
            <AlertDialog.Title className="text-xl font-bold">{p?.title}</AlertDialog.Title>
            {p?.body && <AlertDialog.Description className="mt-2 text-soft">{p.body}</AlertDialog.Description>}
            {p?.input && (
              <label className="mt-4 block text-sm font-semibold">{p.input.label}
                <Input className="mt-1.5 font-normal" value={value} onChange={(e) => setValue(e.target.value)} maxLength={200} autoFocus />
              </label>
            )}
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <AlertDialog.Cancel asChild><Button>{t('Cancel·la')}</Button></AlertDialog.Cancel>
              <Button type="submit" variant={p?.danger ? 'danger' : 'primary'}>{p?.action || t('Continua')}</Button>
            </div>
          </form>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
