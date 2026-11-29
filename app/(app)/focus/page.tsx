'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Timer as TimerIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { updateSettings, useSettings } from '@/lib/store';
import { useToday } from '@/hooks/use-today';
import { playChime } from '@/lib/sound';
import { toast } from '@/hooks/use-toast';

type Phase = 'work' | 'shortBreak' | 'longBreak';

const PHASE_LABELS: Record<Phase, string> = {
  work: 'Focus session',
  shortBreak: 'Short break',
  longBreak: 'Long break',
};

export default function FocusPage() {
  const settings = useSettings();
  const today = useToday();
  const [phase, setPhase] = useState<Phase>('work');
  const [remaining, setRemaining] = useState(settings.timer.work * 60);
  const [running, setRunning] = useState(false);
  const [cycle, setCycle] = useState(0); // completed work sessions in current cycle
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const durationFor = (p: Phase) =>
    p === 'work'
      ? settings.timer.work * 60
      : p === 'shortBreak'
        ? settings.timer.shortBreak * 60
        : settings.timer.longBreak * 60;

  // Reset remaining time when phase or durations change while paused.
  useEffect(() => {
    if (!running) setRemaining(durationFor(phase));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, settings.timer]);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }
    intervalRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r > 1) return r - 1;
        // Phase complete
        clearInterval(intervalRef.current!);
        intervalRef.current = null;
        completePhase();
        return 0;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const completePhase = () => {
    setRunning(false);
    playChime();
    if (phase === 'work') {
      const sessions = settings.sessionsCompleted + 1;
      updateSettings({ sessionsCompleted: sessions });
      const nextCycle = cycle + 1;
      setCycle(nextCycle);
      const next: Phase = nextCycle % 4 === 0 ? 'longBreak' : 'shortBreak';
      setPhase(next);
      setRemaining(durationFor(next));
      toast({
        title: 'Focus session complete',
        description: `Nice work. Time for a ${next === 'longBreak' ? 'long' : 'short'} break.`,
      });
    } else {
      setPhase('work');
      setRemaining(durationFor('work'));
      toast({ title: 'Break over', description: 'Ready for another focus session?' });
    }
  };

  const switchPhase = (p: Phase) => {
    setPhase(p);
    setRunning(false);
    setRemaining(durationFor(p));
  };

  const reset = () => {
    setRunning(false);
    setRemaining(durationFor(phase));
  };

  const total = durationFor(phase);
  const pct = total > 0 ? ((total - remaining) / total) * 100 : 0;
  const mm = Math.floor(remaining / 60).toString().padStart(2, '0');
  const ss = (remaining % 60).toString().padStart(2, '0');

  return (
    <div className="mx-auto max-w-3xl animate-fade-up">
      <div className="text-center">
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Focus
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pomodoro timer — {settings.sessionsCompleted} session
          {settings.sessionsCompleted === 1 ? '' : 's'} completed all-time.
        </p>
      </div>

      <section className="mt-8 rounded-2xl border bg-card p-6 shadow-sm sm:p-10">
        <div className="flex justify-center gap-2">
          {(['work', 'shortBreak', 'longBreak'] as Phase[]).map((p) => (
            <button
              key={p}
              onClick={() => switchPhase(p)}
              aria-pressed={phase === p}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95',
                phase === p
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              {PHASE_LABELS[p]}
            </button>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-center">
          <div className="relative flex h-56 w-56 items-center justify-center">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <circle cx="50" cy="50" r="45" fill="none" strokeWidth="6" className="stroke-muted" />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                strokeWidth="6"
                strokeLinecap="round"
                className="stroke-primary transition-all duration-500"
                strokeDasharray={`${(pct / 100) * 283} 283`}
              />
            </svg>
            <div className="absolute text-center">
              <p className="font-display text-5xl font-bold tabular-nums text-foreground">
                {mm}:{ss}
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
                {PHASE_LABELS[phase]}
              </p>
            </div>
          </div>

          <div className="mt-8 flex items-center gap-3">
            <button
              onClick={() => setRunning((r) => !r)}
              className="flex h-12 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:opacity-90 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98]"
            >
              {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {running ? 'Pause' : remaining < total ? 'Resume' : 'Start'}
            </button>
            <button
              onClick={reset}
              aria-label="Reset timer"
              className="flex h-12 w-12 items-center justify-center rounded-xl border text-foreground transition-all duration-200 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 flex items-center gap-1.5">
            {Array.from({ length: 4 }, (_, i) => (
              <span
                key={i}
                className={cn(
                  'h-2 w-6 rounded-full transition-colors duration-300',
                  i < cycle ? 'bg-primary' : 'bg-muted'
                )}
              />
            ))}
            <span className="ml-2 text-[11px] text-muted-foreground">
              {cycle % 4} of 4 until a long break
            </span>
          </div>
        </div>
      </section>

      <section className="mt-6 rounded-2xl border bg-card p-5 shadow-sm">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <TimerIcon className="h-4 w-4 text-primary" /> Session lengths
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {(
            [
              { key: 'work', label: 'Focus (min)' },
              { key: 'shortBreak', label: 'Short break (min)' },
              { key: 'longBreak', label: 'Long break (min)' },
            ] as const
          ).map(({ key, label }) => (
            <div key={key}>
              <label htmlFor={`timer-${key}`} className="text-xs font-semibold text-foreground">
                {label}
              </label>
              <input
                id={`timer-${key}`}
                type="number"
                min={1}
                max={120}
                value={settings.timer[key]}
                onChange={(e) => {
                  const v = Math.max(1, Math.min(120, Number(e.target.value) || 1));
                  updateSettings({ timer: { ...settings.timer, [key]: v } });
                }}
                className="mt-1.5 h-10 w-full rounded-xl border bg-background px-3.5 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
              />
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-muted-foreground">
          Changes apply to the next session. Timer preferences are saved on this device.
          {today ? '' : ''}
        </p>
      </section>
    </div>
  );
}
