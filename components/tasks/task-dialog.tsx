'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { toast } from '@/hooks/use-toast';
import { CATEGORIES, type Priority, type Task } from '@/lib/types';
import { addTask, updateTask, type TaskInput } from '@/lib/store';

interface TaskDialogProps {
  open: boolean;
  onClose: () => void;
  task?: Task | null; // null = create mode
  defaultDate?: string;
}

const EMPTY_FORM = {
  title: '',
  description: '',
  date: '',
  time: '',
  priority: 'medium' as Priority,
  category: 'Work',
};

export function TaskDialog({ open, onClose, task = null, defaultDate }: TaskDialogProps) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form, string>>>({});

  useEffect(() => {
    if (open) {
      setForm(
        task
          ? {
              title: task.title,
              description: task.description,
              date: task.date,
              time: task.time,
              priority: task.priority,
              category: task.category,
            }
          : {
              ...EMPTY_FORM,
              date: defaultDate ?? format(new Date(), 'yyyy-MM-dd'),
            }
      );
      setErrors({});
    }
  }, [open, task, defaultDate]);

  if (!open) return null;

  const set = (field: keyof typeof form, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof typeof form, string>> = {};
    if (!form.title.trim()) next.title = 'Title is required.';
    if (!form.date) next.date = 'Date is required.';
    if (!form.category) next.category = 'Category is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const input: TaskInput = {
      title: form.title.trim(),
      description: form.description.trim(),
      date: form.date,
      time: form.time,
      priority: form.priority,
      category: form.category,
    };
    if (task) {
      updateTask(task.id, input);
      toast({ title: 'Task updated', description: form.title.trim() });
    } else {
      addTask(input);
      toast({ title: 'Task created', description: form.title.trim() });
    }
    onClose();
  };

  const labelCls = 'text-xs font-semibold text-foreground';
  const inputCls =
    'h-10 w-full rounded-xl border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-all duration-200 hover:border-input focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div
        className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={task ? 'Edit task' : 'New task'}
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border bg-card p-4 shadow-2xl animate-fade-up sm:rounded-2xl sm:p-6"
      >
        <h2 className="font-display text-lg font-bold text-foreground">
          {task ? 'Edit task' : 'New task'}
        </h2>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label htmlFor="task-title" className={labelCls}>
              Title <span className="text-destructive">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder="What needs to be done?"
              className={`mt-1.5 ${inputCls}`}
              aria-invalid={!!errors.title}
            />
            {errors.title && <p className="mt-1 text-xs text-destructive">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="task-desc" className={labelCls}>
              Description
            </label>
            <textarea
              id="task-desc"
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              placeholder="Optional details..."
              rows={3}
              className="mt-1.5 w-full resize-none rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-all duration-200 hover:border-input focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="task-date" className={labelCls}>
                Date <span className="text-destructive">*</span>
              </label>
              <input
                id="task-date"
                type="date"
                value={form.date}
                onChange={(e) => set('date', e.target.value)}
                className={`mt-1.5 ${inputCls}`}
                aria-invalid={!!errors.date}
              />
              {errors.date && <p className="mt-1 text-xs text-destructive">{errors.date}</p>}
            </div>
            <div>
              <label htmlFor="task-time" className={labelCls}>
                Time
              </label>
              <input
                id="task-time"
                type="time"
                value={form.time}
                onChange={(e) => set('time', e.target.value)}
                className={`mt-1.5 ${inputCls}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="task-priority" className={labelCls}>
                Priority
              </label>
                <select
                id="task-priority"
                value={form.priority}
                onChange={(e) => set('priority', e.target.value)}
                className={`mt-1.5 ${inputCls}`}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label htmlFor="task-category" className={labelCls}>
                Category <span className="text-destructive">*</span>
              </label>
              <select
                id="task-category"
                value={form.category}
                onChange={(e) => set('category', e.target.value)}
                className={`mt-1.5 ${inputCls}`}
                aria-invalid={!!errors.category}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 text-xs text-destructive">{errors.category}</p>
              )}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end sm:gap-3">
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
              {task ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
