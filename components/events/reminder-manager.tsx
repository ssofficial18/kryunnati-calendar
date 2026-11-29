'use client';

import { useEffect, useRef } from 'react';
import { toast } from '@/hooks/use-toast';
import { playChime } from '@/lib/sound';
import { useEvents, useSettings } from '@/lib/store';
import { occurrencesForDate } from '@/lib/events';

/**
 * Checks every 30 seconds whether any event reminder is due and fires a
 * toast + chime once per event/reminder-time pair.
 */
export function ReminderManager() {
  const events = useEvents();
  const settings = useSettings();
  const firedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!settings.notifications) return;

    const tick = () => {
      const now = new Date();
      const dateKey = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now
        .getDate()
        .toString()
        .padStart(2, '0')}`;
      const nowMin = now.getHours() * 60 + now.getMinutes();

      for (const occ of occurrencesForDate(events, dateKey)) {
        const { event, startMin } = occ;
        if (event.reminder < 0 || event.allDay) continue;
        const due = startMin - event.reminder;
        const key = `${event.id}:${dateKey}:${event.reminder}`;
        if (nowMin >= due && nowMin < due + 1 && !firedRef.current.has(key)) {
          firedRef.current.add(key);
          toast({
            title: event.reminder === 0 ? `Starting now: ${event.title}` : `Upcoming: ${event.title}`,
            description:
              event.reminder === 0
                ? 'Your event starts now.'
                : `Starts in ${event.reminder} minute${event.reminder === 1 ? '' : 's'}.`,
          });
          playChime();
        }
      }
    };

    tick();
    const interval = setInterval(tick, 30_000);
    return () => clearInterval(interval);
  }, [events, settings.notifications]);

  return null;
}
