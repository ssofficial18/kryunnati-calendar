'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Plus, Target, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { addGoal, deleteGoal, updateGoal, useGoals, type GoalInput } from '@/lib/store';
import { useToday } from '@/hooks/use-today';
import { toast } from '@/hooks/use-toast';

interface FormState {
  title: string;
  description: string;
  targetDate: string;
  progress: number;
}

export default function GoalsPage() {
  const today = useToday();
  const goals = useGoals();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>({
    title: '',
    description: '',
    targetDate: '',
    progress: 0,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      const g = goals.find((x) => x.id === editingId);
      setForm(
        g
          ? { title: g.title, description: g.description, targetDate: g.targetDate, progress: g.progress }
          : { title: '', description: '', targetDate: today || format(new Date(), 'yyyy-MM-dd'), progress: 0 }
      );
      setError('');
    }
  }, [open, editingId, goals, today]);

  const save = () => {
    if (!form.title.trim()) {
      setError('Title is required.');
      return;
    }
    if (!form.targetDate) {
      setError('Target date is required.');
      return;
    }
    const input: GoalInput = {
      title: form.title.trim(),
      description: form.description.trim(),
      targetDate: form.targetDate,
      progress: form.progress,
    };
    if (editingId) {
      updateGoal(editingId, input);
      toast({ title: 'Goal updated', description: input.title });
    } else {
      addGoal(input);
      toast({ title: 'Goal created', description: input.title });
    }
    setOpen(false);
  };

  const handleDelete = (id: string) => {
    const g = goals.find((x) => x.id === id);
    deleteGoal(id);
    toast({ title: 'Goal deleted', description: g?.title });
  };

  const handleToggleComplete = (id: string) => {
    const g = goals.find((x) => x.id === id);
    if (!g) return;
    updateGoal(id, { completed: !g.completed, progress: !g.completed ? 100 : g.progress });
    toast({
      title: g.completed ? 'Goal reopened' : 'Goal completed',
      description: g.title,
    });
  };

  const inputCls =
    'h-10 w-full rounded-xl border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-all duration-200 hover:border-input focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20';

  return (
    <div className="mx-auto max-w-5xl animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Goals
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {goals.filter((g) => !g.completed).length} active · {goals.filter((g) => g.completed).length}{' '}
            completed
          </p>
        </div>
        <button
          onClick={() => {
            setEditingId(null);
            setOpen(true);
          }}
          className="flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:opacity-90 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          New goal
        </button>
      </div>

      {goals.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border bg-card py-16 text-center shadow-sm">
          <Target className="h-8 w-8 text-muted-foreground/60" />
          <p className="mt-3 text-sm font-medium text-foreground">No goals yet</p>
          <p className="mt-1 max-w-xs text-xs text-muted-foreground">
            Set a goal with a target date and track your progress toward it.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {goals.map((g) => (
            <article
              key={g.id}
              className="rounded-2xl border bg-card p-5 shadow-sm transition-all duration-200 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <h3
                  className={cn(
                    'font-display text-base font-bold text-foreground',
                    g.completed && 'text-muted-foreground line-through'
                  )}
                >
                  {g.title}
                </h3>
                <button
                  onClick={() => handleToggleComplete(g.id)}
                  aria-label={g.completed ? 'Mark as active' : 'Mark as completed'}
                  className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-90 transition-transform"
                >
                  <CheckCircle2
                    className={cn('h-5 w-5', g.completed ? 'text-primary' : 'text-muted-foreground hover:text-primary')}
                  />
                </button>
              </div>
              {g.description && (
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{g.description}</p>
              )}
              <p className="mt-3 text-[11px] font-medium text-muted-foreground">
                Target: {formatDateLabel(g.targetDate)}
              </p>
              <div className="mt-2">
                <div className="mb-1 flex justify-between text-[11px] text-muted-foreground">
                  <span>Progress</span>
                  <span>{g.progress}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-500"
                    style={{ width: `${g.progress}%` }}
                  />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={g.progress}
                  aria-label={`Progress for ${g.title}`}
                  onChange={(e) => updateGoal(g.id, { progress: Number(e.target.value) })}
                  className="h-1.5 flex-1 cursor-pointer accent-primary"
                />
                <div className="ml-3 flex gap-1">
                  <button
                    onClick={() => {
                      setEditingId(g.id);
                      setOpen(true);
                    }}
                    aria-label={`Edit ${g.title}`}
                    className="rounded-lg px-2 py-1 text-xs font-semibold text-primary transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(g.id)}
                    aria-label={`Delete ${g.title}`}
                    className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <div
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-fade-in"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingId ? 'Edit goal' : 'New goal'}
            className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border bg-card p-4 shadow-2xl animate-fade-up sm:rounded-2xl sm:p-6"
          >
            <h2 className="font-display text-lg font-bold text-foreground">
              {editingId ? 'Edit goal' : 'New goal'}
            </h2>
            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="goal-title" className="text-xs font-semibold text-foreground">
                  Title <span className="text-destructive">*</span>
                </label>
                <input
                  id="goal-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, title: e.target.value }));
                    setError('');
                  }}
                  placeholder="e.g. Run a half marathon"
                  className={`mt-1.5 ${inputCls}`}
                />
              </div>
              <div>
                <label htmlFor="goal-desc" className="text-xs font-semibold text-foreground">
                  Description
                </label>
                <textarea
                  id="goal-desc"
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Why does this goal matter?"
                  rows={2}
                  className="mt-1.5 w-full resize-none rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3">
                <div>
                  <label htmlFor="goal-date" className="text-xs font-semibold text-foreground">
                    Target date <span className="text-destructive">*</span>
                  </label>
                  <input
                    id="goal-date"
                    type="date"
                    value={form.targetDate}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, targetDate: e.target.value }));
                      setError('');
                    }}
                    className={`mt-1.5 ${inputCls}`}
                  />
                </div>
                <div>
                  <label htmlFor="goal-progress" className="text-xs font-semibold text-foreground">
                    Progress: {form.progress}%
                  </label>
                  <input
                    id="goal-progress"
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={form.progress}
                    onChange={(e) => setForm((f) => ({ ...f, progress: Number(e.target.value) }))}
                    className="mt-3 h-1.5 w-full cursor-pointer accent-primary"
                  />
                </div>
              </div>
              {error && <p className="text-xs text-destructive">{error}</p>}
              <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end sm:gap-3">
                <button
                  onClick={() => setOpen(false)}
                  className="h-10 rounded-xl border px-4 text-sm font-semibold text-foreground transition-all duration-200 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
                >
                  Cancel
                </button>
                <button
                  onClick={save}
                  className="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98]"
                >
                  {editingId ? 'Save changes' : 'Create goal'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function formatDateLabel(key: string): string {
  const d = new Date(`${key}T00:00:00`);
  return Number.isNaN(d.getTime()) ? key : format(d, 'MMM d, yyyy');
}
