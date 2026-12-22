import type { LucideIcon } from 'lucide-react'
import { DropdownMenu as M } from 'radix-ui'
import type { ReactNode } from 'react'
import { cn } from './core'

export interface MenuItem { label: ReactNode; icon?: LucideIcon; onSelect: () => void; danger?: boolean; disabled?: boolean }

export function Menu({ trigger, items, label }: { trigger: ReactNode; items: (MenuItem | false | null | undefined | '')[]; label?: ReactNode }) {
  return (
    <M.Root>
      <M.Trigger asChild>{trigger}</M.Trigger>
      <M.Portal>
        <M.Content align="end" sideOffset={6} collisionPadding={10}
          className="z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-56 max-w-[90vw] overflow-y-auto rounded-2xl border border-line bg-surface p-1.5 text-ink shadow-xl data-[state=open]:animate-in data-[state=open]:fade-in data-[state=open]:zoom-in-95">
          {label && <M.Label className="px-3 py-2 text-sm text-soft">{label}</M.Label>}
          {items.filter((i): i is MenuItem => !!i).map((i, n) => (
            <M.Item key={n} disabled={i.disabled} onSelect={i.onSelect}
              className={cn('flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 font-medium outline-none data-disabled:opacity-50 data-highlighted:bg-sunken', i.danger && 'text-danger')}>
              {i.icon && <i.icon className="size-4.5 shrink-0" aria-hidden />}
              <span className="min-w-0 flex-1">{i.label}</span>
            </M.Item>
          ))}
        </M.Content>
      </M.Portal>
    </M.Root>
  )
}
