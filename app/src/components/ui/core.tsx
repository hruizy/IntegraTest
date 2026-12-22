import { cva, type VariantProps } from 'class-variance-authority'
import { type ClassValue, clsx } from 'clsx'
import { AlertTriangle, CheckCircle2, ChevronDown, Info, type LucideIcon, XCircle } from 'lucide-react'
import { Slot } from 'radix-ui'
import { type ComponentProps, type ReactNode, useId } from 'react'
import { twMerge } from 'tailwind-merge'

export const cn = (...x: ClassValue[]) => twMerge(clsx(x))

const button = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-xl font-semibold transition-colors select-none disabled:opacity-50 disabled:pointer-events-none [&_svg]:size-[1.15em] [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-brand text-on-brand hover:bg-brand-strong',
        secondary: 'border border-line bg-surface text-ink hover:bg-sunken',
        tint: 'bg-tint text-on-tint hover:brightness-95 dark:hover:brightness-110',
        ghost: 'text-ink hover:bg-sunken',
        danger: 'border border-line bg-surface text-danger hover:bg-bad',
        lime: 'bg-lime text-[#14372f] hover:brightness-95',
        hero: 'border border-white/35 text-white hover:bg-white/10',
      },
      size: { sm: 'min-h-9 px-3 text-sm', md: 'min-h-11 px-4 text-[0.95rem]', lg: 'min-h-13 px-6 text-base', icon: 'size-11 text-lg' },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  },
)
export type ButtonProps = ComponentProps<'button'> & VariantProps<typeof button> & { asChild?: boolean }
export function Button({ className, variant, size, asChild, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : 'button'
  return <Comp {...(asChild ? {} : { type: 'button' as const })} className={cn(button({ variant, size }), className)} {...props} />
}

export const Card = ({ className, ...p }: ComponentProps<'div'>) => (
  <div className={cn('min-w-0 rounded-card border border-line bg-surface p-4 sm:p-6', className)} {...p} />
)

const tones = {
  tint: 'bg-tint text-on-tint', peach: 'bg-peach text-on-peach', sunken: 'bg-sunken text-ink', good: 'bg-good text-on-good',
  bad: 'bg-bad text-on-bad', warn: 'bg-warn text-on-warn',
}
export type Tone = keyof typeof tones
export const Badge = ({ tone = 'tint', className, ...p }: ComponentProps<'span'> & { tone?: Tone }) => (
  <span className={cn('inline-flex max-w-full items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-semibold', tones[tone], className)} {...p} />
)

const icons: Partial<Record<Tone, LucideIcon>> = { warn: AlertTriangle, good: CheckCircle2, bad: XCircle }
export function Callout({ tone = 'sunken', children, className, ...p }: ComponentProps<'div'> & { tone?: Tone }) {
  const Icon = icons[tone] || Info
  return (
    <div className={cn('flex gap-3 rounded-2xl px-4 py-3 text-[0.95rem]', tones[tone], className)} {...p}>
      <Icon className="mt-0.5 size-5 shrink-0 opacity-80" aria-hidden />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

export function PageHeader({ title, children, actions, back }: { title: ReactNode; children?: ReactNode; actions?: ReactNode; back?: ReactNode }) {
  return (
    <header className="mb-6">
      {back && <div className="no-print mb-2 -ml-2">{back}</div>}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="text-[1.75rem] font-bold sm:text-4xl">{title}</h1>
          {children && <p className="mt-2 max-w-[65ch] text-soft">{children}</p>}
        </div>
        {actions && <div className="no-print flex flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  )
}

const control =
  'w-full min-w-0 rounded-xl border border-field/60 bg-surface px-3.5 text-base text-ink placeholder:text-soft/80 focus-visible:border-brand disabled:opacity-60'
export const Input = ({ className, ...p }: ComponentProps<'input'>) => <input className={cn(control, 'h-11', className)} {...p} />
export const Textarea = ({ className, ...p }: ComponentProps<'textarea'>) => (
  <textarea className={cn(control, 'min-h-28 resize-y py-2.5 leading-relaxed', className)} {...p} />
)

export type SelectOption = string | [value: string, label: string]
export function Select({ options, className, ...p }: ComponentProps<'select'> & { options: SelectOption[] }) {
  return (
    <span className={cn('relative block', className)}>
      <select className={cn(control, 'h-11 appearance-none truncate pr-10')} {...p}>
        {options.map((o) => {
          const [v, l] = Array.isArray(o) ? o : [o, o]
          return <option key={v} value={v}>{l}</option>
        })}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-soft" aria-hidden />
    </span>
  )
}

/** Etiqueta associada al control amb un id generat. */
export function Field({ label, hint, className, children }: { label: ReactNode; hint?: ReactNode; className?: string; children: (id: string) => ReactNode }) {
  const id = useId()
  return (
    <div className={cn('min-w-0', className)}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      {children(id)}
      {hint && <p className="mt-1.5 text-sm text-soft">{hint}</p>}
    </div>
  )
}

export function Check({ label, hint, className, ...p }: Omit<ComponentProps<'input'>, 'type'> & { label: ReactNode; hint?: ReactNode }) {
  return (
    <label className={cn('flex min-h-11 items-start gap-3 rounded-xl py-2.5', className)}>
      <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-(--brand)" {...p} />
      <span className="min-w-0">
        <span className="font-medium">{label}</span>
        {hint && <span className="block text-sm text-soft">{hint}</span>}
      </span>
    </label>
  )
}

export function Segmented<T extends string>({ value, onChange, options, label, className }: { value: T; onChange: (v: T) => void; options: [T, ReactNode][]; label: string; className?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('flex flex-wrap gap-1 rounded-2xl bg-sunken p-1', className)}>
      {options.map(([v, l]) => (
        <button key={v} type="button" role="radio" aria-checked={v === value} onClick={() => onChange(v)}
          className={cn('min-h-10 flex-1 rounded-xl px-3 text-sm font-semibold whitespace-nowrap transition-colors', v === value ? 'bg-surface text-ink shadow-sm' : 'text-soft hover:text-ink')}>
          {l}
        </button>
      ))}
    </div>
  )
}

export function Disclosure({ title, children, open, className }: { title: ReactNode; children: ReactNode; open?: boolean; className?: string }) {
  return (
    <details open={open} className={cn('group min-w-0 rounded-2xl border border-line bg-surface', className)}>
      <summary className="flex min-h-12 list-none items-center justify-between gap-3 px-4 py-3 font-semibold [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">{title}</span>
        <ChevronDown className="size-5 shrink-0 text-soft transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="px-4 pb-4">{children}</div>
    </details>
  )
}

export function Meter({ value, max, label, className }: { value: number; max: number; label: string; className?: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className={cn('h-2 overflow-hidden rounded-full bg-sunken', className)}>
      <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${max ? (100 * value) / max : 0}%` }} />
    </div>
  )
}

export function Empty({ title, children, action, icon: Icon = Info }: { title: string; children?: ReactNode; action?: ReactNode; icon?: LucideIcon }) {
  return (
    <div className="flex flex-col items-center rounded-card border border-dashed border-field/50 px-5 py-10 text-center">
      <span className="mb-3 grid size-12 place-items-center rounded-2xl bg-tint text-on-tint"><Icon className="size-6" aria-hidden /></span>
      <h2 className="text-lg font-bold">{title}</h2>
      {children && <p className="mt-1 max-w-[50ch] text-soft">{children}</p>}
      {action && <div className="mt-4 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  )
}

export function DataTable({ head, rows, caption }: { head: ReactNode[]; rows: ReactNode[][]; caption: string }) {
  return (
    <section className="overflow-x-auto rounded-2xl border border-line" tabIndex={0} aria-label={caption}>
      <table className="w-full text-left text-sm">
        <thead className="bg-sunken"><tr>{head.map((h, i) => <th key={i} className="px-3 py-2.5 font-semibold">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => <tr key={i} className="border-t border-line">{r.map((c, j) => <td key={j} className="px-3 py-2.5 align-top">{c}</td>)}</tr>)}
        </tbody>
      </table>
    </section>
  )
}
