'use client';

import { useSyncExternalStore } from 'react';
import type { AppSettings, CalEvent, Goal, Task } from './types';
import { isColorKey, isPriority, isRepeat } from './types';

const TASKS_KEY = 'kryunnati.tasks';
const GOALS_KEY = 'kryunnati.goals';
const EVENTS_KEY = 'kryunnati.events';
const SETTINGS_KEY = 'kryunnati.settings';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  displayName: '',
  notifications: true,
  timer: { work: 25, shortBreak: 5, longBreak: 15 },
  sessionsCompleted: 0,
};

interface AppState {
  tasks: Task[];
  goals: Goal[];
  events: CalEvent[];
  settings: AppSettings;
}

const EMPTY_STATE: AppState = { tasks: [], goals: [], events: [], settings: DEFAULT_SETTINGS };

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function normalizeTask(raw: unknown): Task | null {
  if (!raw || typeof raw !== 'object') return null;
  const t = raw as Record<string, unknown>;
  if (typeof t.id !== 'string' || typeof t.title !== 'string' || typeof t.date !== 'string') {
    return null;
  }
  return {
    id: t.id,
    title: t.title,
    description: typeof t.description === 'string' ? t.description : '',
    date: t.date,
    time: typeof t.time === 'string' ? t.time : '',
    priority: isPriority(t.priority) ? t.priority : 'medium',
    category: typeof t.category === 'string' && t.category ? t.category : 'Other',
    completed: t.completed === true,
    createdAt: typeof t.createdAt === 'string' ? t.createdAt : new Date().toISOString(),
  };
}

function normalizeGoal(raw: unknown): Goal | null {
  if (!raw || typeof raw !== 'object') return null;
  const g = raw as Record<string, unknown>;
  if (typeof g.id !== 'string' || typeof g.title !== 'string' || typeof g.targetDate !== 'string') {
    return null;
  }
  const progress = typeof g.progress === 'number' ? Math.min(100, Math.max(0, g.progress)) : 0;
  return {
    id: g.id,
    title: g.title,
    description: typeof g.description === 'string' ? g.description : '',
    targetDate: g.targetDate,
    progress,
    completed: g.completed === true,
    createdAt: typeof g.createdAt === 'string' ? g.createdAt : new Date().toISOString(),
  };
}

function normalizeEvent(raw: unknown): CalEvent | null {
  if (!raw || typeof raw !== 'object') return null;
  const e = raw as Record<string, unknown>;
  if (typeof e.id !== 'string' || typeof e.title !== 'string') return null;
  if (typeof e.startDate !== 'string' || typeof e.endDate !== 'string') return null;
  return {
    id: e.id,
    title: e.title,
    description: typeof e.description === 'string' ? e.description : '',
    location: typeof e.location === 'string' ? e.location : '',
    startDate: e.startDate,
    startTime: typeof e.startTime === 'string' ? e.startTime : '09:00',
    endDate: e.endDate,
    endTime: typeof e.endTime === 'string' ? e.endTime : '10:00',
    allDay: e.allDay === true,
    color: isColorKey(e.color) ? e.color : 'teal',
    repeat: isRepeat(e.repeat) ? e.repeat : 'none',
    reminder: typeof e.reminder === 'number' ? e.reminder : -1,
    createdAt: typeof e.createdAt === 'string' ? e.createdAt : new Date().toISOString(),
  };
}

function loadState(): AppState {
  if (typeof window === 'undefined') return EMPTY_STATE;
  const tasks = safeParse<unknown[]>(localStorage.getItem(TASKS_KEY), [])
    .map(normalizeTask)
    .filter((t): t is Task => t !== null);
  const goals = safeParse<unknown[]>(localStorage.getItem(GOALS_KEY), [])
    .map(normalizeGoal)
    .filter((g): g is Goal => g !== null);
  const events = safeParse<unknown[]>(localStorage.getItem(EVENTS_KEY), [])
    .map(normalizeEvent)
    .filter((e): e is CalEvent => e !== null);
  const storedSettings = safeParse<Partial<AppSettings> | null>(
    localStorage.getItem(SETTINGS_KEY),
    null
  );
  const settings: AppSettings = storedSettings
    ? {
        ...DEFAULT_SETTINGS,
        ...storedSettings,
        timer: { ...DEFAULT_SETTINGS.timer, ...(storedSettings.timer ?? {}) },
      }
    : DEFAULT_SETTINGS;
  return { tasks, goals, events, settings };
}

let state: AppState = EMPTY_STATE;
const listeners = new Set<() => void>();
let initialized = false;

function init() {
  if (initialized) return;
  initialized = true;
  state = loadState();
}

function setState(partial: Partial<AppState>) {
  state = { ...state, ...partial };
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function useAppState(): AppState {
  init();
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => EMPTY_STATE
  );
}

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/* ---------- Tasks ---------- */

function persistTasks(tasks: Task[]) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  }
}

export type TaskInput = Pick<
  Task,
  'title' | 'description' | 'date' | 'time' | 'priority' | 'category'
>;

export function addTask(input: TaskInput): Task {
  const task: Task = {
    ...input,
    id: uid(),
    completed: false,
    createdAt: new Date().toISOString(),
  };
  const tasks = [task, ...state.tasks];
  setState({ tasks });
  persistTasks(tasks);
  return task;
}

export function updateTask(id: string, patch: Partial<TaskInput> & { completed?: boolean }) {
  const tasks = state.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t));
  setState({ tasks });
  persistTasks(tasks);
}

export function deleteTask(id: string) {
  const tasks = state.tasks.filter((t) => t.id !== id);
  setState({ tasks });
  persistTasks(tasks);
}

export function toggleTask(id: string) {
  const tasks = state.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
  setState({ tasks });
  persistTasks(tasks);
}

/* ---------- Goals ---------- */

function persistGoals(goals: Goal[]) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(GOALS_KEY, JSON.stringify(goals));
  }
}

export type GoalInput = Pick<Goal, 'title' | 'description' | 'targetDate' | 'progress'>;

export function addGoal(input: GoalInput): Goal {
  const goal: Goal = {
    ...input,
    id: uid(),
    completed: false,
    createdAt: new Date().toISOString(),
  };
  const goals = [goal, ...state.goals];
  setState({ goals });
  persistGoals(goals);
  return goal;
}

export function updateGoal(id: string, patch: Partial<GoalInput> & { completed?: boolean }) {
  const goals = state.goals.map((g) => (g.id === id ? { ...g, ...patch } : g));
  setState({ goals });
  persistGoals(goals);
}

export function deleteGoal(id: string) {
  const goals = state.goals.filter((g) => g.id !== id);
  setState({ goals });
  persistGoals(goals);
}

/* ---------- Events ---------- */

function persistEvents(events: CalEvent[]) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
  }
}

export type EventInput = Omit<CalEvent, 'id' | 'createdAt'>;

export function addEvent(input: EventInput): CalEvent {
  const event: CalEvent = {
    ...input,
    id: uid(),
    createdAt: new Date().toISOString(),
  };
  const events = [event, ...state.events];
  setState({ events });
  persistEvents(events);
  return event;
}

export function updateEvent(id: string, patch: Partial<EventInput>) {
  const events = state.events.map((e) => (e.id === id ? { ...e, ...patch } : e));
  setState({ events });
  persistEvents(events);
}

export function deleteEvent(id: string) {
  const events = state.events.filter((e) => e.id !== id);
  setState({ events });
  persistEvents(events);
}

/* ---------- Settings ---------- */

function persistSettings(settings: AppSettings) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }
}

export function updateSettings(patch: Partial<AppSettings>) {
  const settings = { ...state.settings, ...patch };
  setState({ settings });
  persistSettings(settings);
}

export function clearAllData() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(TASKS_KEY);
    localStorage.removeItem(GOALS_KEY);
    localStorage.removeItem(EVENTS_KEY);
    localStorage.removeItem(SETTINGS_KEY);
  }
  state = { tasks: [], goals: [], events: [], settings: DEFAULT_SETTINGS };
  listeners.forEach((l) => l());
}

/* ---------- Hooks ---------- */

export function useTasks() {
  const { tasks } = useAppState();
  return tasks;
}

export function useGoals() {
  const { goals } = useAppState();
  return goals;
}

export function useEvents() {
  const { events } = useAppState();
  return events;
}

export function useSettings() {
  const { settings } = useAppState();
  return settings;
}
