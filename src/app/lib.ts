import { toast } from 'sonner'
import i18n, { locale } from '@/i18n'
import { UserError } from '@/domain/text'

/** Executa una acció i mostra l’error a l’usuari si falla. */
export async function attempt<T>(fn: () => T | Promise<T>): Promise<T | undefined> {
  try {
    return await fn()
  } catch (e) {
    if (!(e instanceof UserError)) console.error(e)
    const quota = e instanceof Error && /quota/i.test(`${e.name} ${e.message}`)
    toast.error(
      e instanceof UserError ? i18n.t(e.message)
        : quota ? i18n.t('No queda espai al dispositiu. Fes una còpia i esborra documents grans.')
          : i18n.t('No s’ha pogut completar l’operació. Torna-ho a provar.'),
    )
    return undefined
  }
}

export function download(blob: Blob, filename: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
export const downloadText = (text: string, filename: string, type = 'text/plain') => download(new Blob([text], { type: `${type};charset=utf-8` }), filename)

export async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    // file:// i alguns navegadors no donen accés al porta-retalls modern.
    const el = document.createElement('textarea')
    el.value = text
    el.style.position = 'fixed'
    el.style.opacity = '0'
    const host = document.querySelector('[role=dialog]') || document.body
    host.append(el)
    el.select()
    const ok = document.execCommand('copy')
    el.remove()
    if (!ok) throw new UserError('No s’ha pogut copiar. Selecciona el text manualment.')
  }
  toast.success(i18n.t('Text copiat.'))
}

export const date = (x: number | string) => new Date(x).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })
export const dateTime = (x: number) => new Date(x).toLocaleString(locale(), { dateStyle: 'medium', timeStyle: 'short' })
export const pct = (x: number | null) => (x === null ? '—' : `${x.toLocaleString(locale(), { maximumFractionDigits: 1 })} %`)
