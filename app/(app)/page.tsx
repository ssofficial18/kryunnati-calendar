'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  addDays,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfWeek,
} from 'date-fns';
import {
  ArrowRight,
  CalendarClock,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Plus,
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useEvents, useTasks } from '@/lib/store';
import { useToday } from '@/hooks/use-today';
import { occurrencesForDate, minToTime, layoutOccurrences } from '@/lib/events';
import { EVENT_COLORS } from '@/lib/types';
import { EventDialog } from '@/components/events/event-dialog';

const HOUR_H = 44;

function SectionCard({
  title,
  icon: Icon,
  action,
  children,
  className,
  delay = 0,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <section
      className={cn('rounded-2xl border bg-card shadow-sm animate-fade-up', className)}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-between border-b px-5 py-4">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Icon className="h-4 w-4 text-primary" />
          {title}
        </h2>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export default function DashboardPage() {
  const today = useToday();
  const events = useEvents();
  const tasks = useTasks();
  const [mounted, setMounted] = useState(false);
  const [dialogDate, setDialogDate] = useState<string | null>(null);
  const [miniMonth, setMiniMonth] = useState<Date | null>(null);

  useEffect(() => {
    setMounted(true);
    setMiniMonth(new Date());
  }, []);

  const now = new Date();
  const todayDate = today ? parseISO(`${today}T00:00:00`) : null;
  const todayOccs = useMemo(
    () => (today ? occurrencesForDate(events, today) : []),
    [events, today]
  );
  const timedToday = todayOccs.filter((o) => !o.event.allDay);
  const laidToday = layoutOccurrences(timedToday);

  const nowMin = now.getHours() * 60 + now.getMinutes();

  const nextEvent = useMemo(() => {
    if (!today) return null;
    const upcoming = timedToday
      .filter((o) => o.endMin > nowMin)
      .sort((a, b) => a.startMin - b.startMin);
    if (upcoming.length > 0) return upcoming[0];
    for (let i = 1; i <= 30; i++) {
      const key = format(addDays(new Date(), i), 'yyyy-MM-dd');
      const occs = occurrencesForDate(events, key)
        .filter((o) => !o.event.allDay)
        .sort((a, b) => a.startMin - b.startMin);
      if (occs.length > 0) return occs[0];
    }
    return null;
  }, [timedToday, nowMin, events, today]);

  const pendingTasks = tasks.filter((t) => !t.completed).length;

  const miniGrid = useMemo(() => {
    if (!miniMonth) return [];
    const start = startOfWeek(startOfMonth(miniMonth), { weekStartsOn: 1 });
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
  }, [miniMonth]);

  const miniHasEvent = (dateKey: string) => occurrencesForDate(events, dateKey).length > 0;

  const gridH = 12 * HOUR_H; // show 12h window? No — show full 24h, compact
  void gridH;

  if (!mounted) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="h-9 w-56 animate-pulse rounded-xl bg-muted" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="h-72 animate-pulse rounded-2xl bg-muted lg:col-span-2" />
          <div className="h-72 animate-pulse rounded-2xl bg-muted" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 animate-fade-up">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Good morning
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {today
              ? format(todayDate ?? new Date(), 'EEEE, MMMM d, yyyy')
              : '\u00A0'}
          </p>
        </div>
        <button
          onClick={() => setDialogDate(today || format(new Date(), 'yyyy-MM-dd'))}
          className="flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:opacity-90 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          Quick event
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Today's timeline */}
        <SectionCard
          title="Today's Schedule"
          icon={CalendarClock}
          className="lg:col-span-2"
          delay={50}
          action={
            <Link
              href="/calendar"
              className="flex shrink-0 items-center gap-1 text-xs font-medium text-primary transition-colors hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
            >
              Full calendar <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          {timedToday.length === 0 && todayOccs.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Nothing scheduled today. Enjoy the open day, or add an event.
            </p>
          ) : (
            <div className="overflow-y-auto" style={{ maxHeight: 380 }}>
              <div className="relative flex">
                <div className="relative w-12 shrink-0" style={{ height: 24 * HOUR_H }}>
                  {Array.from({ length: 24 }, (_, h) => (
                    <div
                      key={h}
                      className="absolute right-2 -translate-y-1/2 text-[10px] font-medium tabular-nums text-muted-foreground"
                      style={{ top: h * HOUR_H }}
                    >
                      {h.toString().padStart(2, '0')}:00
                    </div>
                  ))}
                </div>
                <div
                  className="relative flex-1 border-l"
                  style={{ height: 24 * HOUR_H }}
                >
                  {Array.from({ length: 24 }, (_, h) => (
                    <div
                      key={h}
                      className="pointer-events-none absolute left-0 right-0 border-t border-border/60"
                      style={{ top: h * HOUR_H }}
                    />
                  ))}
                  {/* current time indicator */}
                  <div
                    className="pointer-events-none absolute left-0 right-0 z-20 flex items-center"
                    style={{ top: (nowMin / (24 * 60)) * 24 * HOUR_H }}
                  >
                    <span className="h-2 w-2 rounded-full bg-destructive" />
                    <span className="h-px flex-1 bg-destructive" />
                  </div>

                  {laidToday.map(({ occ, col, cols }) => {
                    const ev = occ.event;
                    const top = (occ.startMin / (24 * 60)) * 24 * HOUR_H;
                    const height = Math.max(
                      ((occ.endMin - occ.startMin) / (24 * 60)) * 24 * HOUR_H,
                      22
                    );
                    const widthPct = 100 / cols;
                    return (
                      <button
                        key={ev.id}
                        onClick={() => setDialogDate(ev.startDate)}
                        style={{
                          top,
                          height,
                          left: `calc(${col * widthPct}% + 2px)`,
                          width: `calc(${widthPct}% - 4px)`,
                        }}
                        className={cn(
                          'absolute z-10 flex flex-col overflow-hidden rounded-lg px-2 py-1 text-left shadow-sm ring-1 ring-black/5 transition-all duration-150 hover:z-20 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                          EVENT_COLORS[ev.color].chip
                        )}
                      >
                        <span className="truncate text-[11px] font-semibold leading-tight">
                          {ev.title}
                        </span>
                        {height > 34 && (
                          <span className="truncate text-[10px] opacity-80">
                            {ev.allDay ? 'All day' : `${ev.startTime} – ${ev.endTime}`}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </SectionCard>

        <div className="space-y-6">
          {/* Next event */}
          <SectionCard title="Next Event" icon={Clock} delay={100}>
            {nextEvent ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className={cn('h-3 w-3 rounded-full', EVENT_COLORS[nextEvent.event.color].dot)} />
                  <p className="font-display text-base font-bold text-foreground">
                    {nextEvent.event.title}
                  </p>
                </div>
                <p className="text-xs text-muted-foreground">
                  {nextEvent.date === today
                    ? nextEvent.startMin <= nowMin
                      ? 'Happening now'
                      : `Today at ${nextEvent.event.startTime}`
                    : format(parseISO(`${nextEvent.date}T00:00:00`), 'EEEE, MMM d')}
                  {nextEvent.event.allDay ? ' · All day' : ` · ${nextEvent.event.startTime}`}
                </p>
                {nextEvent.event.location && (
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" /> {nextEvent.event.location}
                  </p>
                )}
              </div>
            ) : (
              <p className="py-4 text-center text-sm text-muted-foreground">
                No upcoming events in the next 30 days.
              </p>
            )}
          </SectionCard>

          {/* Mini calendar */}
          <SectionCard
            title={miniMonth ? format(miniMonth, 'MMMM yyyy') : 'Month'}
            icon={CalendarDays}
            delay={150}
            action={
              <div className="flex gap-1">
                <button
                  onClick={() => setMiniMonth((m) => (m ? addMonths(m, -1) : m))}
                  aria-label="Previous month"
                  className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setMiniMonth((m) => (m ? addMonths(m, 1) : m))}
                  aria-label="Next month"
                  className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            }
          >
            <div className="grid grid-cols-7 gap-0.5 text-center">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                <span key={i} className="pb-1 text-[10px] font-semibold text-muted-foreground">
                  {d}
                </span>
              ))}
              {miniGrid.map((day) => {
                const key = format(day, 'yyyy-MM-dd');
                const isToday = todayDate ? isSameDay(day, todayDate) : false;
                const inMonth = miniMonth ? isSameMonth(day, miniMonth) : false;
                const hasEvent = miniHasEvent(key);
                return (
                  <span
                    key={key}
                    className={cn(
                      'relative mx-auto flex h-6 w-6 items-center justify-center rounded-full text-[11px]',
                      inMonth ? 'text-foreground' : 'text-muted-foreground/50',
                      isToday && 'bg-primary font-bold text-primary-foreground'
                    )}
                  >
                    {format(day, 'd')}
                    {hasEvent && !isToday && (
                      <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-primary" />
                    )}
                  </span>
                );
              })}
            </div>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-muted px-3 py-2.5">
              <span className="text-xs font-medium text-muted-foreground">Pending tasks</span>
              <span className="text-sm font-bold text-foreground">{pendingTasks}</span>
            </div>
          </SectionCard>
        </div>
      </div>

      {/* Upcoming events list */}
      <SectionCard title="Upcoming Events" icon={CalendarDays} delay={200}>
        {(() => {
          const list: { dateKey: string; occ: ReturnType<typeof occurrencesForDate>[number] }[] = [];
          for (let i = 0; i < 14 && list.length < 6; i++) {
            const key = format(addDays(todayDate ?? new Date(), i), 'yyyy-MM-dd');
            for (const occ of occurrencesForDate(events, key).sort((a, b) => a.startMin - b.startMin)) {
              if (list.length < 6) list.push({ dateKey: key, occ });
            }
          }
          if (list.length === 0) {
            return (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No upcoming events in the next two weeks.
              </p>
            );
          }
          return (
            <ul className="divide-y">
              {list.map(({ dateKey, occ }) => (
                <li key={`${occ.event.id}-${dateKey}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 first:pt-0 last:pb-0">
                  <span className="w-28 shrink-0 text-xs font-semibold tabular-nums text-muted-foreground">
                    {dateKey === today
                      ? `Today ${occ.event.allDay ? '' : occ.event.startTime}`
                      : format(parseISO(`${dateKey}T00:00:00`), 'EEE, MMM d')}
                    {occ.event.allDay ? ' · All day' : ''}
                  </span>
                  <span className={cn('h-7 w-1 shrink-0 rounded-full', EVENT_COLORS[occ.event.color].dot)} />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                    {occ.event.title}
                  </span>
                  {occ.event.location && (
                    <span className="flex w-full items-center gap-1 text-xs text-muted-foreground min-[400px]:w-auto sm:hidden">
                      <MapPin className="h-3 w-3" /> {occ.event.location}
                    </span>
                  )}
                  {occ.event.location && (
                    <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
                      <MapPin className="h-3 w-3" /> {occ.event.location}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          );
        })()}
      </SectionCard>

      <EventDialog
        open={dialogDate !== null}
        onClose={() => setDialogDate(null)}
        defaultDate={dialogDate ?? undefined}
      />
    </div>
  );
}

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function addMonths(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}
