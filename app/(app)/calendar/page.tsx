'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  addDays,
  addMonths,
  addWeeks,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfWeek,
} from 'date-fns';
import { CalendarDays, ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { deleteEvent, updateEvent, useEvents } from '@/lib/store';
import { useToday } from '@/hooks/use-today';
import { toast } from '@/hooks/use-toast';
import { EVENT_COLORS, type CalEvent } from '@/lib/types';
import { layoutOccurrences, minToTime, occurrencesForDate, toMin } from '@/lib/events';
import { EventDialog } from '@/components/events/event-dialog';

type View = 'month' | 'week' | 'day' | 'agenda';

const HOUR_H = 56; // px per hour in the timeline
const SLOT = 30; // minutes per snap slot

interface DialogState {
  open: boolean;
  event: CalEvent | null;
  date?: string;
  start?: string;
}

function toKey(d: Date): string {
  return format(d, 'yyyy-MM-dd');
}

export default function CalendarPage() {
  const today = useToday();
  const events = useEvents();
  const [mounted, setMounted] = useState(false);
  const [view, setView] = useState<View>('month');
  const [anchor, setAnchor] = useState<Date | null>(null);
  const [dialog, setDialog] = useState<DialogState>({ open: false, event: null });
  const [detailDate, setDetailDate] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    setAnchor(new Date());
  }, []);

  const current = anchor ?? new Date();
  const todayDate = today ? parseISO(`${today}T00:00:00`) : null;

  const occurrencesFor = (dateKey: string) => occurrencesForDate(events, dateKey);

  const navigate = (dir: 1 | -1) => {
    const base = anchor ?? new Date();
    if (view === 'month') setAnchor(addMonths(base, dir));
    else if (view === 'week') setAnchor(addWeeks(base, dir));
    else setAnchor(addDays(base, dir));
    // agenda navigation handled by its own pager below
  };

  const [agendaOffset, setAgendaOffset] = useState(0);

  const goToday = () => {
    setAnchor(new Date());
    setAgendaOffset(0);
  };

  const monthGrid = useMemo(() => {
    const start = startOfWeek(current, { weekStartsOn: 1 });
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
  }, [current]);

  const weekDays = useMemo(() => {
    const start = startOfWeek(current, { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [current]);

  const agendaDays = useMemo(() => {
    const base = todayDate ?? current;
    const start = addDays(base, agendaOffset * 7);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [todayDate, current, agendaOffset]);

  const handleDelete = (id: string) => {
    const ev = events.find((e) => e.id === id);
    deleteEvent(id);
    toast({ title: 'Event deleted', description: ev?.title });
  };

  const openEdit = (e: CalEvent) => setDialog({ open: true, event: e });
  const openCreate = (dateKey: string, start?: string) =>
    setDialog({ open: true, event: null, date: dateKey, start });

  /* Drag & drop: move event to a new day + time slot, preserving duration. */
  const handleDrop = (e: React.DragEvent, dateKey: string, slotY: number, columnH: number) => {
    e.preventDefault();
    const id = dragId;
    setDragId(null);
    if (!id) return;
    const ev = events.find((x) => x.id === id);
    if (!ev) return;

    const ratio = Math.max(0, Math.min(1, slotY / columnH));
    const snapMin = Math.round((ratio * 24 * 60) / SLOT) * SLOT;
    const startMin = Math.min(snapMin, 24 * 60 - 1);

    if (ev.allDay) {
      const durationDays =
        Math.round((parseISO(`${ev.endDate}T00:00:00`).getTime() - parseISO(`${ev.startDate}T00:00:00`).getTime()) / 86400000) || 0;
      const newEnd = format(addDays(parseISO(`${dateKey}T00:00:00`), durationDays), 'yyyy-MM-dd');
      updateEvent(id, { startDate: dateKey, endDate: newEnd });
    } else {
      const duration = Math.max(toMin(ev.endTime) - toMin(ev.startTime), SLOT);
      updateEvent(id, {
        startDate: dateKey,
        startTime: minToTime(startMin),
        endDate: dateKey,
        endTime: minToTime(startMin + duration),
      });
    }
    toast({ title: 'Event moved', description: `${ev.title} → ${dateKey} ${ev.allDay ? '' : minToTime(startMin)}` });
  };

  const headerLabel =
    view === 'month'
      ? format(current, 'MMMM yyyy')
      : view === 'week'
        ? `${format(weekDays[0], 'MMM d')} – ${format(weekDays[6], 'MMM d, yyyy')}`
        : view === 'day'
          ? format(current, 'EEEE, MMMM d, yyyy')
          : `${format(agendaDays[0], 'MMM d')} – ${format(agendaDays[6], 'MMM d, yyyy')}`;

  if (!mounted) {
    return (
      <div className="mx-auto max-w-7xl">
        <div className="h-9 w-48 animate-pulse rounded-xl bg-muted" />
        <div className="mt-5 h-[520px] animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Calendar
          </h1>
          <p className="mt-1 hidden text-sm text-muted-foreground sm:block">
            Click a time slot to create an event. Drag events to reschedule.
          </p>
          <p className="mt-1 text-sm text-muted-foreground sm:hidden">
            Tap a slot to create an event.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border bg-card p-1">
            {(['month', 'week', 'day', 'agenda'] as View[]).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                aria-pressed={view === v}
                className={cn(
                  'rounded-lg px-2.5 py-1.5 text-xs font-semibold capitalize transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95 sm:px-3',
                  view === v
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                {v}
              </button>
            ))}
          </div>
          <button
            onClick={() => openCreate(today || toKey(new Date()))}
            className="flex h-9 items-center gap-2 rounded-xl bg-primary px-3.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:opacity-90 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            New event
          </button>
        </div>
      </div>

      <section className="mt-5 rounded-2xl border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b px-4 py-3 sm:px-5">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => (view === 'agenda' ? setAgendaOffset((o) => o - 1) : navigate(-1))}
              aria-label="Previous"
              className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={goToday}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
            >
              Today
            </button>
            <button
              onClick={() => (view === 'agenda' ? setAgendaOffset((o) => o + 1) : navigate(1))}
              aria-label="Next"
              className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <h2 className="min-w-0 truncate text-sm font-semibold text-foreground sm:text-base">{headerLabel}</h2>
        </div>

        {/* ---------- MONTH ---------- */}
        {view === 'month' && (
          <div className="p-3 sm:p-4">
            <div className="grid grid-cols-7 gap-1 pb-2">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <div
                  key={d}
                  className="text-center text-[11px] font-semibold uppercase tracking-wide text-muted-foreground"
                >
                  <span className="sm:hidden">{d.charAt(0)}</span>
                  <span className="hidden sm:inline">{d}</span>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {monthGrid.map((day) => {
                const key = toKey(day);
                const occs = occurrencesFor(key);
                const inMonth = isSameMonth(day, current);
                const isToday = todayDate ? isSameDay(day, todayDate) : false;
                const allDay = occs.filter((o) => o.event.allDay);
                const timed = occs.filter((o) => !o.event.allDay).slice(0, 3);
                return (
                  <button
                    key={key}
                    onClick={() => setDetailDate(key)}
                    className={cn(
                      'flex min-h-[76px] flex-col items-start gap-0.5 rounded-xl border p-1.5 text-left transition-all duration-200 hover:border-ring hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] sm:min-h-[96px] sm:p-2',
                      inMonth ? 'bg-background' : 'bg-muted/40 opacity-60',
                      isToday && 'border-primary ring-1 ring-primary'
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold',
                        isToday ? 'bg-primary text-primary-foreground' : 'text-foreground'
                      )}
                    >
                      {format(day, 'd')}
                    </span>
                    {allDay.length > 0 && (
                      <span className="w-full truncate rounded bg-muted px-1 py-0.5 text-[9px] font-medium text-muted-foreground sm:text-[10px]">
                        {allDay.length} all-day
                      </span>
                    )}
                    {timed.map((o) => (
                      <span
                        key={o.event.id}
                        className={cn(
                          'w-full truncate rounded px-1 py-0.5 text-[9px] font-medium sm:text-[10px]',
                          EVENT_COLORS[o.event.color].chip
                        )}
                      >
                        {o.event.startTime} {o.event.title}
                      </span>
                    ))}
                    {occs.filter((o) => !o.event.allDay).length > 3 && (
                      <span className="px-1 text-[9px] text-muted-foreground sm:text-[10px]">
                        +{occs.filter((o) => !o.event.allDay).length - 3} more
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ---------- WEEK / DAY timeline ---------- */}
        {(view === 'week' || view === 'day') && (
          <Timeline
            days={view === 'week' ? weekDays : [current]}
            todayDate={todayDate}
            occurrencesFor={occurrencesFor}
            dragId={dragId}
            setDragId={setDragId}
            onSlotClick={openCreate}
            onEventClick={openEdit}
            onDrop={handleDrop}
          />
        )}

        {/* ---------- AGENDA ---------- */}
        {view === 'agenda' && (
          <div className="divide-y p-4 sm:p-5">
            {agendaDays.map((day) => {
              const key = toKey(day);
              const occs = occurrencesFor(key);
              const isToday = todayDate ? isSameDay(day, todayDate) : false;
              return (
                <div key={key} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-2">
                    <h3
                      className={cn(
                        'text-sm font-semibold',
                        isToday ? 'text-primary' : 'text-foreground'
                      )}
                    >
                      {format(day, 'EEEE, MMM d')}
                      {isToday && ' · Today'}
                    </h3>
                    <button
                      onClick={() => openCreate(key)}
                      aria-label={`Add event on ${key}`}
                      className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {occs.length === 0 ? (
                    <p className="mt-2 text-xs text-muted-foreground">No events.</p>
                  ) : (
                    <ul className="mt-2 space-y-1.5">
                      {occs
                        .sort((a, b) => a.startMin - b.startMin)
                        .map((o) => (
                          <li key={o.event.id}>
                            <button
                              onClick={() => openEdit(o.event)}
                              className={cn(
                                'flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left transition-all duration-200 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99]'
                              )}
                            >
                              <span className="w-20 shrink-0 text-xs font-semibold tabular-nums text-muted-foreground sm:w-24">
                                {o.event.allDay
                                  ? 'All day'
                                  : `${o.event.startTime} – ${o.event.endTime}`}
                              </span>
                              <span
                                className={cn('h-6 w-1 rounded-full', EVENT_COLORS[o.event.color].dot)}
                              />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-medium text-foreground">
                                  {o.event.title}
                                </span>
                                {o.event.location && (
                                  <span className="block truncate text-[11px] text-muted-foreground">
                                    {o.event.location}
                                  </span>
                                )}
                              </span>
                              {o.event.repeat !== 'none' && (
                                <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                                  {o.event.repeat}
                                </span>
                              )}
                            </button>
                          </li>
                        ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Day detail modal (from month view) */}
      {detailDate && (
        <DayDetail
          dateKey={detailDate}
          occurrences={occurrencesFor(detailDate)}
          onClose={() => setDetailDate(null)}
          onAdd={() => {
            openCreate(detailDate);
            setDetailDate(null);
          }}
          onEdit={(e) => {
            openEdit(e);
            setDetailDate(null);
          }}
          onDelete={handleDelete}
        />
      )}

      <EventDialog
        open={dialog.open}
        event={dialog.event}
        defaultDate={dialog.date}
        defaultStart={dialog.start}
        onClose={() => setDialog({ open: false, event: null })}
      />
    </div>
  );
}

/* ================= Timeline (week & day views) ================= */

interface TimelineProps {
  days: Date[];
  todayDate: Date | null;
  occurrencesFor: (dateKey: string) => ReturnType<typeof occurrencesForDate>;
  dragId: string | null;
  setDragId: (id: string | null) => void;
  onSlotClick: (dateKey: string, start?: string) => void;
  onEventClick: (e: CalEvent) => void;
  onDrop: (e: React.DragEvent, dateKey: string, slotY: number, columnH: number) => void;
}

function Timeline({
  days,
  todayDate,
  occurrencesFor,
  dragId,
  setDragId,
  onSlotClick,
  onEventClick,
  onDrop,
}: TimelineProps) {
  const gridH = 24 * HOUR_H;

  return (
    <div className="overflow-x-auto">
      <div
        style={
          days.length > 1
            ? { minWidth: `${56 + days.length * 110}px` }
            : undefined
        }
      >
      {/* Day headers */}
      <div
        className="grid"
        style={{ gridTemplateColumns: `56px repeat(${days.length}, minmax(0, 1fr))` }}
      >
        <div />
        {days.map((day) => (
          <div key={toKey(day)} className="border-l px-2 py-1.5 text-center">
            <span
              className={cn(
                'text-[11px] font-semibold',
                todayDate && isSameDay(day, todayDate) ? 'text-primary' : 'text-foreground'
              )}
            >
              {format(day, 'EEE d')}
            </span>
          </div>
        ))}
      </div>

      {/* All-day row */}
      <div className="border-b">
        <div
          className="grid"
          style={{ gridTemplateColumns: `56px repeat(${days.length}, minmax(0, 1fr))` }}
        >
          <div className="flex items-center justify-end pr-2 text-[10px] font-semibold uppercase text-muted-foreground">
            All day
          </div>
          {days.map((day) => {
            const key = toKey(day);
            const allDay = occurrencesFor(key).filter((o) => o.event.allDay);
            const isToday = todayDate ? isSameDay(day, todayDate) : false;
            return (
              <div
                key={key}
                className={cn('space-y-1 border-l p-1.5', isToday && 'bg-accent/50')}
              >
                {allDay.map((o) => (
                  <button
                    key={o.event.id}
                    draggable
                    onDragStart={() => setDragId(o.event.id)}
                    onDragEnd={() => setDragId(null)}
                    onClick={() => onEventClick(o.event)}
                    className={cn(
                      'block w-full cursor-grab truncate rounded px-1.5 py-0.5 text-left text-[10px] font-medium transition-transform duration-150 hover:scale-[1.01] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing',
                      EVENT_COLORS[o.event.color].chip,
                      dragId === o.event.id && 'opacity-50'
                    )}
                  >
                    {o.event.title}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* Hour grid */}
      <div className="overflow-y-auto" style={{ maxHeight: 'min(70vh, 640px)' }}>
        <div
          className="grid"
          style={{ gridTemplateColumns: `56px repeat(${days.length}, minmax(0, 1fr))` }}
        >
          {/* hour gutter */}
          <div className="relative" style={{ height: gridH }}>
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

          {days.map((day) => {
            const key = toKey(day);
            const isToday = todayDate ? isSameDay(day, todayDate) : false;
            const timed = occurrencesFor(key).filter((o) => !o.event.allDay);
            const laid = layoutOccurrences(timed);
            return (
              <div
                key={key}
                className={cn('relative border-l', isToday && 'bg-accent/30')}
                style={{ height: gridH }}
                onClick={(e) => {
                  if (e.target === e.currentTarget) {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const y = e.clientY - rect.top;
                    const min = Math.round(((y / gridH) * 24 * 60) / SLOT) * SLOT;
                    onSlotClick(key, minToTime(Math.min(min, 23 * 60 + 30)));
                  }
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  onDrop(e, key, e.clientY - rect.top, gridH);
                }}
              >
                {Array.from({ length: 24 }, (_, h) => (
                  <div
                    key={h}
                    className="pointer-events-none absolute left-0 right-0 border-t border-border/60"
                    style={{ top: h * HOUR_H }}
                  />
                ))}

                {laid.map(({ occ, col, cols }) => {
                  const ev = occ.event;
                  const top = (occ.startMin / (24 * 60)) * gridH;
                  const height = Math.max(
                    ((occ.endMin - occ.startMin) / (24 * 60)) * gridH,
                    20
                  );
                  const widthPct = 100 / cols;
                  return (
                    <button
                      key={ev.id}
                      draggable
                      onDragStart={() => setDragId(ev.id)}
                      onDragEnd={() => setDragId(null)}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEventClick(ev);
                      }}
                      style={{
                        top,
                        height,
                        left: `calc(${col * widthPct}% + 2px)`,
                        width: `calc(${widthPct}% - 4px)`,
                      }}
                      className={cn(
                        'absolute z-10 flex cursor-grab flex-col overflow-hidden rounded-lg px-2 py-1 text-left shadow-sm ring-1 ring-black/5 transition-all duration-150 hover:z-20 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing',
                        EVENT_COLORS[ev.color].chip,
                        dragId === ev.id && 'opacity-50'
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
            );
          })}
        </div>
      </div>

      </div>
    </div>
  );
}

/* ================= Day detail modal (month view click) ================= */

function DayDetail({
  dateKey,
  occurrences,
  onClose,
  onAdd,
  onEdit,
  onDelete,
}: {
  dateKey: string;
  occurrences: ReturnType<typeof occurrencesForDate>;
  onClose: () => void;
  onAdd: () => void;
  onEdit: (e: CalEvent) => void;
  onDelete: (id: string) => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const sorted = [...occurrences].sort((a, b) => a.startMin - b.startMin);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div
        className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Events for ${dateKey}`}
        className="relative max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border bg-card p-5 shadow-2xl animate-fade-up sm:rounded-2xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display flex items-center gap-2 text-base font-bold text-foreground">
            <CalendarDays className="h-4 w-4 text-primary" />
            {format(parseISO(`${dateKey}T00:00:00`), 'EEEE, MMMM d')}
          </h3>
          <button
            onClick={onAdd}
            className="flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition-all duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
        {sorted.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No events on this day yet.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {sorted.map((o) => (
              <li key={o.event.id} className="flex items-center gap-3">
                <button
                  onClick={() => onEdit(o.event)}
                  className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border px-3 py-2 text-left transition-all duration-200 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99]"
                >
                  <span className="w-16 shrink-0 text-xs font-semibold tabular-nums text-muted-foreground sm:w-24">
                    {o.event.allDay ? 'All day' : `${o.event.startTime} – ${o.event.endTime}`}
                  </span>
                  <span className={cn('h-6 w-1 rounded-full', EVENT_COLORS[o.event.color].dot)} />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                    {o.event.title}
                  </span>
                </button>
                <button
                  onClick={() => onDelete(o.event.id)}
                  aria-label={`Delete ${o.event.title}`}
                  className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
