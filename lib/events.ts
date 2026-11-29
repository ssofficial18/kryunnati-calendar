import { parseISO } from 'date-fns';
import type { CalEvent } from './types';

export interface Occurrence {
  event: CalEvent;
  date: string; // yyyy-MM-dd of this occurrence
  startMin: number; // minutes from midnight
  endMin: number; // minutes from midnight (clipped to same day, max 1440)
}

export function toMin(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minToTime(min: number): string {
  const clamped = Math.max(0, Math.min(24 * 60, min));
  const h = Math.floor(clamped / 60) % 24;
  const m = clamped % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

function baseEndMin(e: CalEvent): number {
  if (e.allDay) return 24 * 60;
  const s = toMin(e.startTime);
  let en = toMin(e.endTime);
  if (en <= s) en = s + 30;
  return Math.min(en, 24 * 60);
}

function sameWeekday(a: Date, b: Date): boolean {
  return a.getDay() === b.getDay();
}

function sameDayOfMonth(a: Date, b: Date): boolean {
  return a.getDate() === b.getDate();
}

/** All occurrences of any event that start on the given date (yyyy-MM-dd), in local time. */
export function occurrencesForDate(events: CalEvent[], dateKey: string): Occurrence[] {
  const day = parseISO(`${dateKey}T00:00:00`);
  const out: Occurrence[] = [];
  for (const e of events) {
    if (dateKey < e.startDate) continue;
    // All-day events cover every day from startDate to endDate
    if (e.allDay) {
      if (dateKey <= e.endDate) {
        out.push({ event: e, date: dateKey, startMin: 0, endMin: 24 * 60 });
      }
      continue;
    }
    if (dateKey === e.startDate) {
      out.push({ event: e, date: dateKey, startMin: toMin(e.startTime), endMin: baseEndMin(e) });
      continue;
    }
    const origin = parseISO(`${e.startDate}T00:00:00`);
    switch (e.repeat) {
      case 'daily':
        out.push({ event: e, date: dateKey, startMin: toMin(e.startTime), endMin: baseEndMin(e) });
        break;
      case 'weekly':
        if (sameWeekday(day, origin)) {
          out.push({ event: e, date: dateKey, startMin: toMin(e.startTime), endMin: baseEndMin(e) });
        }
        break;
      case 'monthly':
        if (sameDayOfMonth(day, origin)) {
          out.push({ event: e, date: dateKey, startMin: toMin(e.startTime), endMin: baseEndMin(e) });
        }
        break;
    }
  }
  return out;
}

export interface LaidOcc {
  occ: Occurrence;
  col: number;
  cols: number;
}

/**
 * Assigns side-by-side columns to overlapping timed occurrences.
 * All-day occurrences are not laid out on the timeline.
 */
export function layoutOccurrences(occs: Occurrence[]): LaidOcc[] {
  const timed = occs
    .filter((o) => !o.event.allDay)
    .sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin);
  const result: LaidOcc[] = [];
  let cluster: Occurrence[] = [];
  let clusterEnd = -1;

  const flush = () => {
    if (cluster.length === 0) return;
    const columnEnds: number[] = [];
    const assigned: { occ: Occurrence; col: number }[] = [];
    for (const o of cluster) {
      let col = columnEnds.findIndex((end) => end <= o.startMin);
      if (col === -1) {
        columnEnds.push(o.endMin);
        col = columnEnds.length - 1;
      } else {
        columnEnds[col] = o.endMin;
      }
      assigned.push({ occ: o, col });
    }
    for (const a of assigned) {
      result.push({ occ: a.occ, col: a.col, cols: columnEnds.length });
    }
    cluster = [];
    clusterEnd = -1;
  };

  for (const o of timed) {
    if (cluster.length > 0 && o.startMin >= clusterEnd) {
      flush();
    }
    cluster.push(o);
    clusterEnd = Math.max(clusterEnd, o.endMin);
  }
  flush();
  return result;
}
