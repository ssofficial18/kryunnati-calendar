'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarDays, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { NAV_ITEMS } from './nav-items';

interface SidebarProps {
  onNavigate?: () => void;
  mobile?: boolean;
}

export function SidebarContent({ onNavigate, mobile }: SidebarProps) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className={cn('flex h-16 items-center gap-3 border-b px-5', mobile && 'justify-between')}>
        <Link href="/" onClick={onNavigate} className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <CalendarDays className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className="font-display block text-base font-bold tracking-tight text-foreground">
              KRYUNNATI
            </span>
            <span className="block text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Calendar
            </span>
          </span>
        </Link>
        {mobile && (
          <button
            onClick={onNavigate}
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto overscroll-contain px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]',
                active
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <item.icon
                className={cn(
                  'h-[18px] w-[18px] transition-transform duration-200 group-hover:scale-110',
                  active && 'text-primary-foreground'
                )}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t p-4">
        <div className="rounded-xl bg-accent p-3.5">
          <p className="text-xs font-semibold text-accent-foreground">
            Daily progress
          </p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
            Your day at a glance, right here on the dashboard.
          </p>
        </div>
      </div>
    </div>
  );
}
