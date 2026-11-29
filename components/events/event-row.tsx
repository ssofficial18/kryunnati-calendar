'use client';

import { MapPin, Pencil, Repeat, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EVENT_COLORS, type CalEvent } from '@/lib/types';

interface EventRowProps {
  event: CalEvent;
  dateKey?: string; // occurrence date if different from event.startDate
  onEdit: (event: CalEvent) => void;
  onDelete: (id: string) => void;
}

export function EventRow({ event, onEdit, onDelete }: EventRowProps) {
  const color = EVENT_COLORS[event.color];

  const timeText = event.allDay
    ? 'All day'
    : `${event.startTime}${event.endTime ? ` – ${event.endTime}` : ''}`;

  return (
    <li className="group flex items-start gap-3 py-3 first:pt-0 last:pb-0">
      <span className={cn('mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full', color.dot)} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{event.title}</p>
        {event.location && (
          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" /> {event.location}
          </p>
        )}
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
          <span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">{timeText}</span>
          {event.repeat !== 'none' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-muted-foreground">
              <Repeat className="h-3 w-3" /> {event.repeat}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1 opacity-0 transition-opacity duration-200 focus-within:opacity-100 group-hover:opacity-100">
        <button
          onClick={() => onEdit(event)}
          aria-label={`Edit ${event.title}`}
          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          onClick={() => onDelete(event.id)}
          aria-label={`Delete ${event.title}`}
          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </li>
  );
}
