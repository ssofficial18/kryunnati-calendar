'use client';

import { CheckCircle2, Circle, Pencil, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PRIORITY_META, type Task } from '@/lib/types';

interface TaskRowProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export function TaskRow({ task, onToggle, onEdit, onDelete }: TaskRowProps) {
  const meta = PRIORITY_META[task.priority];

  return (
    <li className="group flex items-start gap-3 py-3 first:pt-0 last:pb-0">
      <button
        onClick={() => onToggle(task.id)}
        aria-label={task.completed ? 'Mark as pending' : 'Mark as completed'}
        className="mt-0.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-90 transition-transform"
      >
        {task.completed ? (
          <CheckCircle2 className="h-5 w-5 text-primary" />
        ) : (
          <Circle className="h-5 w-5 text-muted-foreground transition-colors hover:text-primary" />
        )}
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={cn(
            'truncate text-sm font-medium text-foreground',
            task.completed && 'text-muted-foreground line-through'
          )}
        >
          {task.title}
        </p>
        {task.description && (
          <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{task.description}</p>
        )}
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
          <span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">
            {task.date}
            {task.time ? ` · ${task.time}` : ''}
          </span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">
            {task.category}
          </span>
          <span className={cn('rounded-full px-2 py-0.5 font-medium', meta.badge)}>
            {meta.label}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1 opacity-0 transition-opacity duration-200 focus-within:opacity-100 group-hover:opacity-100">
        <button
          onClick={() => onEdit(task)}
          aria-label={`Edit ${task.title}`}
          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          onClick={() => onDelete(task.id)}
          aria-label={`Delete ${task.title}`}
          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </li>
  );
}
