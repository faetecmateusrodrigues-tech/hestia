import {
  Bell,
  CalendarDays,
  Car,
  ChevronDown,
  DoorOpen,
  Building2,
  LayoutDashboard,
  type LucideIcon,
  Megaphone,
  MoreHorizontal,
  Package,
  Shield,
  Trees,
  UserCheck,
  UserCog,
  Users,
  Wrench,
} from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';

import { Button, Card } from '@/components/ui/primitives';
import { cn } from '@/lib/utils';

/**
 * Miniature copies of the real Héstia screens. They use the same tokens,
 * primitives and texts as the app so the animation shows the actual system.
 * Every clickable piece carries a `data-t` id that scene scripts point at.
 */

export type MockRole = 'porter' | 'resident' | 'admin';

const people: Record<MockRole, { name: string; role: string; initials: string }> = {
  porter: { name: 'Roberto Silva', role: 'Porteiro', initials: 'RS' },
  resident: { name: 'Ana Beatriz Lima', role: 'Morador', initials: 'AB' },
  admin: { name: 'Administração Héstia', role: 'Super administrador', initials: 'AH' },
};

interface NavEntry {
  label: string;
  icon: LucideIcon;
}

const navPainel: NavEntry = { label: 'Painel', icon: LayoutDashboard };
const navAll: Record<MockRole, NavEntry[]> = {
  resident: [
    navPainel,
    { label: 'Espaços', icon: Trees },
    { label: 'Reservas', icon: CalendarDays },
    { label: 'Encomendas', icon: Package },
    { label: 'Veículos', icon: Car },
    { label: 'Avisos', icon: Megaphone },
    { label: 'Notificações', icon: Bell },
  ],
  porter: [
    navPainel,
    { label: 'Funcionários', icon: UserCog },
    { label: 'Blocos', icon: Building2 },
    { label: 'Unidades', icon: DoorOpen },
    { label: 'Espaços', icon: Trees },
    { label: 'Reservas', icon: CalendarDays },
    { label: 'Visitantes', icon: UserCheck },
    { label: 'Encomendas', icon: Package },
    { label: 'Manutenção', icon: Wrench },
    { label: 'Veículos', icon: Car },
    { label: 'Avisos', icon: Megaphone },
  ],
  admin: [
    navPainel,
    { label: 'Moradores', icon: Users },
    { label: 'Funcionários', icon: UserCog },
    { label: 'Blocos', icon: Building2 },
    { label: 'Unidades', icon: DoorOpen },
    { label: 'Espaços', icon: Trees },
    { label: 'Reservas', icon: CalendarDays },
    { label: 'Visitantes', icon: UserCheck },
    { label: 'Encomendas', icon: Package },
    { label: 'Avisos', icon: Megaphone },
    { label: 'Administradores', icon: Shield },
  ],
};

const sectionOf: Record<string, string> = {
  Painel: 'Visão geral',
  Moradores: 'Gestão',
  Espaços: 'Gestão',
  Reservas: 'Operação',
  Visitantes: 'Operação',
  Encomendas: 'Operação',
  Veículos: 'Operação',
  Avisos: 'Comunicação',
};

export function MockApp({
  role,
  page,
  children,
  overlay,
}: {
  role: MockRole;
  page: string;
  children: ReactNode;
  overlay?: ReactNode;
}) {
  const person = people[role];
  return (
    <div className="relative flex h-full w-full bg-paper font-sans text-ink">
      <aside className="flex w-[132px] shrink-0 flex-col border-r border-line bg-paper-soft">
        <div className="flex h-12 items-center gap-2 border-b border-line px-3">
          <img src="/hestia-logo.svg" alt="" className="size-6 shrink-0" />
          <p className="font-serif text-sm leading-none font-semibold">Héstia</p>
        </div>
        <nav className="flex flex-1 flex-col gap-0.5 px-2 py-2.5">
          {navAll[role].map((item) => {
            const Icon = item.icon;
            const active = item.label === page;
            return (
              <div
                key={item.label}
                data-t={`nav-${item.label}`}
                className={cn(
                  'flex items-center gap-2 rounded-md px-2 py-[5px] text-[10.5px] font-medium transition-colors duration-300',
                  active ? 'bg-moss-700 text-white shadow-sm' : 'text-ink-soft',
                )}
              >
                <Icon className="size-3 shrink-0" />
                {item.label}
              </div>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-line bg-paper px-4">
          <p className="text-[8.5px] font-semibold tracking-[0.16em] text-muted uppercase">
            Héstia <span className="mx-1 text-line-strong">/</span>
            <span className="text-ink-soft">{sectionOf[page] ?? 'Gestão'}</span>
          </p>
          <div
            key={role}
            data-t="user-pill"
            className="anim-pop flex items-center gap-1.5 rounded-full border border-line bg-paper-soft py-0.5 pr-2.5 pl-0.5"
          >
            <span className="flex size-5 items-center justify-center rounded-full bg-moss-100 text-[8px] font-semibold text-moss-800">
              {person.initials}
            </span>
            <span className="leading-none">
              <span className="block text-[8.5px] font-semibold">{person.name}</span>
              <span className="block text-[7px] text-muted uppercase">{person.role}</span>
            </span>
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-hidden px-4 py-3.5">{children}</main>
      </div>
      {overlay}
    </div>
  );
}

export function MockPage({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div key={title} className="anim-fade space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl leading-tight font-semibold">{title}</h2>
          <p className="mt-0.5 text-[10px] text-muted">{description}</p>
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

export function MockButton({
  tid,
  children,
  variant,
  className,
}: {
  tid?: string;
  children: ReactNode;
  variant?: 'primary' | 'outline' | 'danger';
  className?: string;
}) {
  return (
    <Button
      data-t={tid}
      tabIndex={-1}
      variant={variant}
      size="sm"
      className={cn('h-7 px-2.5 text-[10px]', className)}
    >
      {children}
    </Button>
  );
}

export function MockTable({
  columns,
  head,
  rows,
}: {
  columns: string;
  head: string[];
  rows: { key: string; cells: ReactNode[]; flash?: boolean }[];
}) {
  const grid: CSSProperties = { gridTemplateColumns: columns };
  return (
    <div className="rounded-lg border border-line bg-paper-soft">
      <div
        style={grid}
        className="grid gap-2 rounded-t-lg border-b border-line bg-paper-deep/60 px-3 py-1.5 text-[9px] font-semibold text-muted"
      >
        {head.map((item, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static header cells
          <span key={index}>{item}</span>
        ))}
      </div>
      {rows.map((row, index) => (
        <div
          key={row.key}
          data-t={`row-${index}`}
          style={grid}
          className={cn(
            'grid items-center gap-2 border-b border-line px-3 py-2 text-[10px] last:border-0',
            row.flash && 'anim-flash',
          )}
        >
          {row.cells.map((cell, cellIndex) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static cell positions
            <div key={cellIndex} className="min-w-0">
              {cell}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function Pill({
  tone,
  children,
}: {
  tone: 'green' | 'amber' | 'blue' | 'neutral' | 'red';
  children: ReactNode;
}) {
  const tones = {
    green: 'border-moss-200 bg-moss-100 text-moss-800',
    amber: 'border-amber-200 bg-amber-50 text-amber-800',
    blue: 'border-sky-200 bg-sky-50 text-sky-800',
    red: 'border-red-200 bg-red-50 text-red-800',
    neutral: 'border-line bg-paper-deep text-ink-soft',
  } as const;
  return (
    <span
      key={String(children)}
      className={cn(
        'anim-pop inline-flex items-center rounded-full border px-2 py-px text-[9px] font-medium whitespace-nowrap',
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

export function RowMenuButton({ tid, children }: { tid: string; children?: ReactNode }) {
  return (
    <div className="relative flex justify-end">
      <span
        data-t={tid}
        className="flex size-6 items-center justify-center rounded-md text-ink-soft"
      >
        <MoreHorizontal className="size-3.5" />
      </span>
      {children}
    </div>
  );
}

export function MockMenu({ items }: { items: { tid: string; label: string; icon: LucideIcon }[] }) {
  return (
    <div className="anim-dialog absolute top-7 right-0 z-30 w-40 rounded-lg border border-line bg-paper-soft p-1 shadow-pop">
      <p className="px-2 py-1 text-[8px] font-semibold tracking-wide text-muted uppercase">Ações</p>
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.tid}
            data-t={item.tid}
            className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[10px] text-ink"
          >
            <Icon className="size-3" /> {item.label}
          </div>
        );
      })}
    </div>
  );
}

export function MockDialog({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children?: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="anim-fade absolute inset-0 z-20 flex items-center justify-center bg-ink/35 p-4">
      <div className="anim-dialog w-[330px] rounded-xl border border-line bg-paper-soft p-4 shadow-pop">
        <h3 className="font-serif text-base leading-tight font-semibold">{title}</h3>
        <p className="mt-1 text-[9.5px] leading-snug text-muted">{description}</p>
        {children ? <div className="mt-3 space-y-2.5">{children}</div> : null}
        <div className="mt-4 flex justify-end gap-2">{footer}</div>
      </div>
    </div>
  );
}

export function MockField({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('space-y-1', className)}>
      <p className="text-[9.5px] font-medium">{label}</p>
      {children}
    </div>
  );
}

export function MockInput({
  tid,
  value,
  placeholder,
  focused,
  tall,
  invalid,
}: {
  tid: string;
  value: string;
  placeholder?: string;
  focused?: boolean;
  tall?: boolean;
  invalid?: boolean;
}) {
  return (
    <div
      data-t={tid}
      className={cn(
        'flex w-full rounded-md border bg-paper-soft px-2.5 text-[10.5px] transition-shadow',
        tall ? 'min-h-[54px] items-start py-1.5 leading-snug' : 'h-7 items-center',
        focused ? 'border-moss-600 ring-2 ring-moss-600/20' : 'border-line-strong',
        invalid && 'border-red-500',
      )}
    >
      <span className={cn(!value && 'text-muted/70')}>
        {value || placeholder}
        {focused ? (
          <span className="anim-caret ml-px inline-block h-3 w-px bg-ink align-middle" />
        ) : null}
      </span>
    </div>
  );
}

export function MockSelect({
  tid,
  value,
  placeholder,
  open,
  options,
  focused,
}: {
  tid: string;
  value?: string;
  placeholder?: string;
  open?: boolean;
  options: { id: string; label: string }[];
  focused?: boolean;
}) {
  return (
    <div className="relative">
      <div
        data-t={tid}
        className={cn(
          'flex h-7 w-full items-center justify-between rounded-md border bg-paper-soft px-2.5 text-[10.5px]',
          focused || open ? 'border-moss-600 ring-2 ring-moss-600/20' : 'border-line-strong',
        )}
      >
        <span className={cn(!value && 'text-muted/70')}>{value || placeholder}</span>
        <ChevronDown className="size-3 text-muted" />
      </div>
      {open ? (
        <div className="anim-dialog absolute top-8 left-0 z-40 w-full rounded-md border border-line bg-paper-soft p-1 shadow-pop">
          {options.map((option) => (
            <div
              key={option.id}
              data-t={`opt-${option.id}`}
              className="rounded px-2 py-1.5 text-[10.5px] text-ink"
            >
              {option.label}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function MockPanel({
  title,
  link,
  tid,
  children,
}: {
  title: string;
  link: string;
  tid?: string;
  children: ReactNode;
}) {
  return (
    <Card data-t={tid} className="p-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="font-serif text-xs font-semibold">{title}</p>
        <p className="text-[8.5px] text-muted">{link} →</p>
      </div>
      <div className="space-y-2">{children}</div>
    </Card>
  );
}

export function MockError({ children }: { children: ReactNode }) {
  return <p className="anim-rise text-[9.5px] font-medium text-red-700">{children}</p>;
}
