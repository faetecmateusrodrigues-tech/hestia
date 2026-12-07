import { useMutation } from '@tanstack/react-query';
import { LogOut, Menu, UserRound, X } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { initials, roleLabels } from '@/lib/format';
import { cn } from '@/lib/utils';

import { type NavSection, findNavItem, navForRole, navSections } from '@/app/navigation';
import { useAuth } from '@/app/use-auth';

import { NotificationBell } from './notification-bell';

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <img src="/hestia-logo.svg" alt="" className="size-10 shrink-0" />
      {!compact ? (
        <div className="leading-tight">
          <p className="font-serif text-xl font-semibold text-ink">Héstia</p>
          <p className="text-[10px] tracking-[0.12em] whitespace-nowrap text-muted uppercase">
            Gestão de condomínio
          </p>
        </div>
      ) : null}
    </div>
  );
}

function SidebarNav({ sections, onNavigate }: { sections: NavSection[]; onNavigate?: () => void }) {
  return (
    <nav className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {sections.map((section) => (
        <div key={section.label} className="space-y-0.5">
          <p className="px-3 pb-0.5 text-[10px] font-semibold tracking-[0.16em] text-muted uppercase">
            {section.label}
          </p>
          {section.items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 rounded-md px-3 py-1 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-moss-700 text-white shadow-sm'
                      : 'text-ink-soft hover:bg-paper-deep hover:text-ink',
                  )
                }
              >
                <Icon className="size-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

function UserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const signOut = useMutation({
    mutationFn: () => logout.mutateAsync(),
    onSuccess: () => navigate('/login', { replace: true }),
    onError: () => {
      toast.error('Não foi possível encerrar a sessão.');
    },
  });

  if (!user) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-2 rounded-full border border-line bg-paper-soft py-1 pr-3 pl-1 transition-colors hover:bg-paper-deep"
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-moss-100 text-xs font-semibold text-moss-800">
            {initials(user.name)}
          </span>
          <span className="hidden text-left leading-tight sm:block">
            <span className="block max-w-36 truncate text-xs font-semibold text-ink">
              {user.name}
            </span>
            <span className="block text-[10px] text-muted uppercase">
              {roleLabels[user.role] ?? user.role}
            </span>
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <p className="text-sm font-semibold text-ink">{user.name}</p>
          <p className="truncate text-xs font-normal text-muted">{user.email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate('/conta')}>
          <UserRound className="size-4" /> Minha conta
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive onSelect={() => signOut.mutate()}>
          <LogOut className="size-4" /> Sair
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AppShell() {
  const { user } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) {
    return null;
  }

  const sections = navForRole(user.role);
  const current = findNavItem(location.pathname);
  const currentSection = navSections.find((section) =>
    current ? section.items.includes(current) : false,
  );

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-line px-5">
        <Brand />
        <button
          type="button"
          className="rounded-md p-1 text-muted hover:bg-paper-deep lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Fechar menu"
        >
          <X className="size-5" />
        </button>
      </div>
      <SidebarNav sections={sections} onNavigate={() => setMobileOpen(false)} />
    </div>
  );

  return (
    <div className="min-h-screen bg-paper">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-line bg-paper-soft lg:block">
        {sidebar}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            className="animate-fade absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
            aria-label="Fechar menu"
          />
          <aside className="animate-in absolute inset-y-0 left-0 w-72 border-r border-line bg-paper-soft shadow-pop">
            {sidebar}
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-paper/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <button
            type="button"
            className="rounded-md border border-line bg-paper-soft p-2 text-ink-soft lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Abrir menu"
          >
            <Menu className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">
              Héstia
              <span className="mx-2 text-line-strong">/</span>
              <span className="text-ink-soft">{currentSection?.label ?? 'Minha conta'}</span>
            </p>
          </div>
          <NotificationBell />
          <UserMenu />
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

/** Shared wrapper for pages that need a single centered column. */
export function PageContainer({ children }: { children: ReactNode }) {
  return <div className="space-y-6">{children}</div>;
}
