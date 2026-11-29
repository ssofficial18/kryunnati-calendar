'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createPortal } from 'react-dom';
import { Bell, LogOut, Menu, Search, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToday } from '@/hooks/use-today';
import { useAuth } from '@/components/auth-provider';
import { EventDialog } from '@/components/events/event-dialog';
import { SidebarContent } from './sidebar';

export function Header() {
  const [open, setOpen] = useState(false);
  const [eventOpen, setEventOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const today = useToday();
  const { user, displayName, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const name = displayName.trim() || user?.email?.split('@')[0] || 'there';
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
    setSigningOut(false);
    router.replace('/login');
  };

  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-md">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => setOpen(true)}
          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden min-w-0 sm:block">
          <p className="truncate text-sm font-semibold text-foreground">
            {today
              ? new Date(`${today}T00:00:00`).toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })
              : '\u00A0'}
          </p>
          <p className="text-xs text-muted-foreground">
            {`Welcome, ${name}`}
          </p>
        </div>

        <button
          onClick={() => setEventOpen(true)}
          className="flex h-9 items-center gap-2 rounded-xl bg-primary px-3.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98] sm:ml-2"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">New event</span>
        </button>

        <div className="relative mx-auto hidden w-full max-w-md md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search..."
            aria-label="Search"
            className="h-10 w-full rounded-xl border bg-card pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground transition-all duration-200 hover:border-input focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
          />
        </div>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <button
            className="relative rounded-xl p-2.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-destructive" />
          </button>

          <button
            onClick={handleSignOut}
            disabled={signingOut}
            aria-label="Sign out"
            title={`Sign out (${name})`}
            className="flex h-9 items-center gap-2 rounded-xl border px-3 text-xs font-semibold text-foreground transition-all duration-200 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95 disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sign out</span>
          </button>

          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
          >
            {initials}
          </span>
        </div>
      </div>

      <EventDialog open={eventOpen} onClose={() => setEventOpen(false)} defaultDate={today || undefined} />

      {open &&
        createPortal(
          <div className="fixed inset-0 z-[60] lg:hidden">
            <div
              className="absolute inset-0 h-full w-full bg-foreground/50 backdrop-blur-sm animate-fade-in"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <aside className="absolute inset-y-0 left-0 flex h-[100dvh] w-72 max-w-[85vw] flex-col bg-card shadow-2xl animate-fade-in">
              <SidebarContent mobile onNavigate={() => setOpen(false)} />
            </aside>
          </div>,
          document.body
        )}
    </header>
  );
}
