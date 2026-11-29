export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description: string;
  date: string; // yyyy-MM-dd
  time: string; // HH:mm, '' when unset
  priority: Priority;
  category: string;
  completed: boolean;
  createdAt: string;
}

export type RepeatRule = 'none' | 'daily' | 'weekly' | 'monthly';

export type ColorKey = 'teal' | 'blue' | 'amber' | 'emerald' | 'rose' | 'slate';

export interface CalEvent {
  id: string;
  title: string;
  description: string;
  location: string;
  startDate: string; // yyyy-MM-dd
  startTime: string; // HH:mm ('00:00' when all-day)
  endDate: string; // yyyy-MM-dd
  endTime: string; // HH:mm
  allDay: boolean;
  color: ColorKey;
  repeat: RepeatRule;
  reminder: number; // minutes before start, -1 = none
  createdAt: string;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  targetDate: string; // yyyy-MM-dd
  progress: number; // 0-100
  completed: boolean;
  createdAt: string;
}

export interface TimerSettings {
  work: number; // minutes
  shortBreak: number;
  longBreak: number;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  displayName: string;
  notifications: boolean;
  timer: TimerSettings;
  sessionsCompleted: number;
}

export const CATEGORIES = ['Work', 'Personal', 'Health', 'Learning', 'Other'] as const;

export const PRIORITY_ORDER: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export const PRIORITY_META: Record<Priority, { label: string; badge: string }> = {
  high: { label: 'High', badge: 'bg-chart-5/10 text-chart-5' },
  medium: { label: 'Medium', badge: 'bg-chart-2/10 text-chart-2' },
  low: { label: 'Low', badge: 'bg-muted text-muted-foreground' },
};

export const EVENT_COLORS: Record<
  ColorKey,
  { label: string; chip: string; dot: string; swatch: string }
> = {
  teal: {
    label: 'Teal',
    chip: 'bg-teal-100 text-teal-900 dark:bg-teal-500/25 dark:text-teal-200',
    dot: 'bg-teal-600',
    swatch: 'bg-teal-600',
  },
  blue: {
    label: 'Blue',
    chip: 'bg-blue-100 text-blue-900 dark:bg-blue-500/25 dark:text-blue-200',
    dot: 'bg-blue-600',
    swatch: 'bg-blue-600',
  },
  amber: {
    label: 'Amber',
    chip: 'bg-amber-100 text-amber-900 dark:bg-amber-500/25 dark:text-amber-200',
    dot: 'bg-amber-500',
    swatch: 'bg-amber-500',
  },
  emerald: {
    label: 'Emerald',
    chip: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/25 dark:text-emerald-200',
    dot: 'bg-emerald-600',
    swatch: 'bg-emerald-600',
  },
  rose: {
    label: 'Rose',
    chip: 'bg-rose-100 text-rose-900 dark:bg-rose-500/25 dark:text-rose-200',
    dot: 'bg-rose-600',
    swatch: 'bg-rose-600',
  },
  slate: {
    label: 'Slate',
    chip: 'bg-slate-200 text-slate-800 dark:bg-slate-500/25 dark:text-slate-200',
    dot: 'bg-slate-600',
    swatch: 'bg-slate-600',
  },
};

export const REMINDER_OPTIONS: { value: number; label: string }[] = [
  { value: -1, label: 'No reminder' },
  { value: 0, label: 'At start time' },
  { value: 5, label: '5 minutes before' },
  { value: 15, label: '15 minutes before' },
  { value: 30, label: '30 minutes before' },
  { value: 60, label: '1 hour before' },
];

export const REPEAT_LABELS: Record<RepeatRule, string> = {
  none: 'Does not repeat',
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
};

export function isPriority(value: unknown): value is Priority {
  return value === 'low' || value === 'medium' || value === 'high';
}

export function isRepeat(value: unknown): value is RepeatRule {
  return value === 'none' || value === 'daily' || value === 'weekly' || value === 'monthly';
}

export function isColorKey(value: unknown): value is ColorKey {
  return typeof value === 'string' && value in EVENT_COLORS;
}
