'use client';

import { useEffect, useRef, useState } from 'react';
import { format } from 'date-fns';
import { MapPin, Repeat, Trash2, X } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import {
  EVENT_COLORS,
  REMINDER_OPTIONS,
  REPEAT_LABELS,
  type CalEvent,
  type ColorKey,
  type RepeatRule,
} from '@/lib/types';
import { addEvent, deleteEvent, updateEvent, type EventInput } from '@/lib/store';

interface EventDialogProps {
  open: boolean;
  onClose: () => void;
  event?: CalEvent | null; // null = create mode
  defaultDate?: string;
  defaultStart?: string;
}

interface FormState {
  title: string;
  description: string;
  location: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  allDay: boolean;
  color: ColorKey;
  repeat: RepeatRule;
  reminder: number;
}

function blankForm(dateKey: string, start = '09:00', end = '10:00'): FormState {
  return {
    title: '',
    description: '',
    location: '',
    startDate: dateKey,
    startTime: start,
    endDate: dateKey,
    endTime: end,
    allDay: false,
    color: 'teal',
    repeat: 'none',
    reminder: -1,
  };
}

export function EventDialog({ open, onClose, event = null, defaultDate, defaultStart }: EventDialogProps) {
  const [form, setForm] = useState<FormState>(() => blankForm(format(new Date(), 'yyyy-MM-dd')));
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setForm(
      event
        ? {
            title: event.title,
            description: event.description,
            location: event.location,
            startDate: event.startDate,
            startTime: event.startTime,
            endDate: event.endDate,
            endTime: event.endTime,
            allDay: event.allDay,
            color: event.color,
            repeat: event.repeat,
            reminder: event.reminder,
          }
        : blankForm(
            defaultDate ?? format(new Date(), 'yyyy-MM-dd'),
            defaultStart ?? '09:00',
            defaultStart ? addMinutes(defaultStart, 60) : '10:00'
          )
    );
    setErrors({});
    titleRef.current?.focus();
  }, [open, event, defaultDate, defaultStart]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const set = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.title.trim()) next.title = 'Title is required.';
    if (!form.startDate) next.startDate = 'Start date is required.';
    if (!form.endDate) {
      next.endDate = 'End date is required.';
    } else if (form.endDate < form.startDate) {
      next.endDate = 'End cannot be before the start.';
    }
    if (!form.allDay && form.endDate === form.startDate && form.endTime <= form.startTime) {
      next.endTime = 'End time must be after start time.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const input: EventInput = {
      title: form.title.trim(),
      description: form.description.trim(),
      location: form.location.trim(),
      startDate: form.startDate,
      startTime: form.allDay ? '00:00' : form.startTime,
      endDate: form.allDay ? form.startDate : form.endDate,
      endTime: form.allDay ? '23:59' : form.endTime,
      allDay: form.allDay,
      color: form.color,
      repeat: form.repeat,
      reminder: form.reminder,
    };
    if (event) {
      updateEvent(event.id, input);
      toast({ title: 'Event updated', description: input.title });
    } else {
      addEvent(input);
      toast({ title: 'Event created', description: input.title });
    }
    onClose();
  };

  const handleDelete = () => {
    if (event) {
      deleteEvent(event.id);
      toast({ title: 'Event deleted', description: event.title });
    }
    onClose();
  };

  const labelCls = 'text-xs font-semibold text-foreground';
  const inputCls =
    'h-10 w-full rounded-xl border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-all duration-200 hover:border-input focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20';
  const errCls = 'mt-1 text-xs text-destructive';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div
        className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={event ? 'Edit event' : 'New event'}
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border bg-card p-4 shadow-2xl animate-fade-up sm:rounded-2xl sm:p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-foreground">
            {event ? 'Edit event' : 'New event'}
          </h2>
          <div className="flex items-center gap-1">
            {event && (
              <button
                onClick={handleDelete}
                aria-label="Delete event"
                className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
            <button
              onClick={onClose}
              aria-label="Close"
              className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSave();
          }}
          noValidate
          className="mt-5 space-y-4"
        >
          <div>
            <label htmlFor="ev-title" className={labelCls}>
              Title <span className="text-destructive">*</span>
            </label>
            <input
              ref={titleRef}
              id="ev-title"
              type="text"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder="Event title"
              className={`mt-1.5 ${inputCls}`}
              aria-invalid={!!errors.title}
            />
            {errors.title && <p className={errCls}>{errors.title}</p>}
          </div>

          <div className="flex items-center justify-between rounded-xl bg-muted px-3.5 py-2.5">
            <span className="text-sm font-medium text-foreground">All-day event</span>
            <button
              type="button"
              role="switch"
              aria-checked={form.allDay}
              onClick={() => set('allDay', !form.allDay)}
              className={cnSwitch(form.allDay)}
            >
              <span
                className={cnKnob(form.allDay)}
              />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3">
            <div>
              <label htmlFor="ev-sd" className={labelCls}>
                Start date <span className="text-destructive">*</span>
              </label>
              <input
                id="ev-sd"
                type="date"
                value={form.startDate}
                onChange={(e) => set('startDate', e.target.value)}
                className={`mt-1.5 ${inputCls}`}
                aria-invalid={!!errors.startDate}
              />
              {errors.startDate && <p className={errCls}>{errors.startDate}</p>}
            </div>
            <div>
              <label htmlFor="ev-st" className={labelCls}>
                Start time
              </label>
              <input
                id="ev-st"
                type="time"
                value={form.startTime}
                disabled={form.allDay}
                onChange={(e) => set('startTime', e.target.value)}
                className={`mt-1.5 ${inputCls} disabled:opacity-40`}
              />
            </div>
            <div>
              <label htmlFor="ev-ed" className={labelCls}>
                End date <span className="text-destructive">*</span>
              </label>
              <input
                id="ev-ed"
                type="date"
                value={form.endDate}
                onChange={(e) => set('endDate', e.target.value)}
                className={`mt-1.5 ${inputCls}`}
                aria-invalid={!!errors.endDate}
              />
              {errors.endDate && <p className={errCls}>{errors.endDate}</p>}
            </div>
            <div>
              <label htmlFor="ev-et" className={labelCls}>
                End time
              </label>
              <input
                id="ev-et"
                type="time"
                value={form.endTime}
                disabled={form.allDay}
                onChange={(e) => set('endTime', e.target.value)}
                className={`mt-1.5 ${inputCls} disabled:opacity-40`}
              />
              {errors.endTime && <p className={errCls}>{errors.endTime}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="ev-loc" className={labelCls}>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> Location
              </span>
            </label>
            <input
              id="ev-loc"
              type="text"
              value={form.location}
              onChange={(e) => set('location', e.target.value)}
              placeholder="Add location (optional)"
              className={`mt-1.5 ${inputCls}`}
            />
          </div>

          <div>
            <label htmlFor="ev-desc" className={labelCls}>
              Description
            </label>
            <textarea
              id="ev-desc"
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              placeholder="Notes for this event (optional)"
              rows={2}
              className="mt-1.5 w-full resize-none rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-all duration-200 hover:border-input focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3">
            <div>
              <span className={labelCls}>Color</span>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {(Object.keys(EVENT_COLORS) as ColorKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => set('color', key)}
                    aria-label={`Color ${EVENT_COLORS[key].label}`}
                    aria-pressed={form.color === key}
                    className={`h-7 w-7 rounded-full ${EVENT_COLORS[key].swatch} transition-all duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                      form.color === key ? 'ring-2 ring-ring ring-offset-2' : ''
                    }`}
                  />
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="ev-repeat" className={labelCls}>
                <span className="inline-flex items-center gap-1">
                  <Repeat className="h-3.5 w-3.5" /> Repeat
                </span>
              </label>
              <select
                id="ev-repeat"
                value={form.repeat}
                onChange={(e) => set('repeat', e.target.value as RepeatRule)}
                className={`mt-1.5 ${inputCls}`}
              >
                {(Object.keys(REPEAT_LABELS) as RepeatRule[]).map((r) => (
                  <option key={r} value={r}>
                    {REPEAT_LABELS[r]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="ev-reminder" className={labelCls}>
              Reminder
            </label>
            <select
              id="ev-reminder"
              value={form.reminder}
              onChange={(e) => set('reminder', Number(e.target.value))}
              className={`mt-1.5 ${inputCls}`}
            >
              {REMINDER_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                  </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-xl border px-4 text-sm font-semibold text-foreground transition-all duration-200 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:opacity-90 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98]"
            >
              {event ? 'Save changes' : 'Create event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function addMinutes(time: string, mins: number): string {
  const [h, m] = time.split(':').map(Number);
  const total = (h * 60 + m + mins) % (24 * 60);
  const hh = Math.floor(total / 60).toString().padStart(2, '0');
  const mm = (total % 60).toString().padStart(2, '0');
  return `${hh}:${mm}`;
}

function cnSwitch(checked: boolean): string {
  return `relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
    checked ? 'bg-primary' : 'bg-muted-foreground/30'
  }`;
}

function cnKnob(checked: boolean): string {
  return `inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ${
    checked ? 'translate-x-6' : 'translate-x-1'
  }`;
}
