'use client';

import { useMemo, useState } from 'react';
import { ListTodo, Plus, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { deleteTask, toggleTask, useTasks } from '@/lib/store';
import { useToday } from '@/hooks/use-today';
import { toast } from '@/hooks/use-toast';
import { PRIORITY_ORDER, PRIORITY_META, type Task } from '@/lib/types';
import { TaskDialog } from '@/components/tasks/task-dialog';
import { TaskRow } from '@/components/tasks/task-row';

type TabFilter = 'all' | 'today' | 'upcoming' | 'completed' | 'pending';
type SortKey = 'date' | 'priority' | 'created';

const TABS: { key: TabFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'today', label: 'Today' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'pending', label: 'Pending' },
  { key: 'completed', label: 'Completed' },
];

export default function TasksPage() {
  const today = useToday();
  const tasks = useTasks();
  const [tab, setTab] = useState<TabFilter>('all');
  const [query, setQuery] = useState('');
  const [priority, setPriority] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [sort, setSort] = useState<SortKey>('date');
  const [editing, setEditing] = useState<Task | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const filtered = useMemo(() => {
    let list = [...tasks];
    switch (tab) {
      case 'today':
        list = list.filter((t) => t.date === today);
        break;
      case 'upcoming':
        list = list.filter((t) => !t.completed && t.date > today);
        break;
      case 'pending':
        list = list.filter((t) => !t.completed);
        break;
      case 'completed':
        list = list.filter((t) => t.completed);
        break;
    }
    if (priority !== 'all') list = list.filter((t) => t.priority === priority);
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      );
    }
    switch (sort) {
      case 'date':
        list.sort((a, b) =>
          a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date)
        );
        break;
      case 'priority':
        list.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
        break;
      case 'created':
        list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
    }
    return list;
  }, [tasks, tab, today, priority, query, sort]);

  const handleToggle = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    toggleTask(id);
    if (task) {
      toast({
        title: task.completed ? 'Task reopened' : 'Task completed',
        description: task.title,
      });
    }
  };

  const handleDelete = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    deleteTask(id);
    toast({ title: 'Task deleted', description: task?.title });
  };

  const selectCls =
    'h-9 rounded-xl border bg-card px-3 text-sm text-foreground transition-all duration-200 hover:border-input focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20';

  return (
    <div className="mx-auto max-w-5xl animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Tasks
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? 'task' : 'tasks'}
          </p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:opacity-90 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          New task
        </button>
      </div>

      <div className="mt-5 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:min-w-[180px] sm:flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tasks..."
              aria-label="Search tasks"
              className="h-9 w-full rounded-xl border bg-card pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground transition-all duration-200 hover:border-input focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as typeof priority)}
            aria-label="Filter by priority"
            className={selectCls}
          >
            <option value="all">All priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            aria-label="Sort tasks"
            className={selectCls}
          >
            <option value="date">Sort by date</option>
            <option value="priority">Sort by priority</option>
            <option value="created">Newest first</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Task filters">
          {TABS.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95',
                tab === t.key
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <section className="mt-5 rounded-2xl border bg-card p-5 shadow-sm">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <ListTodo className="h-8 w-8 text-muted-foreground/60" />
            <p className="mt-3 text-sm font-medium text-foreground">No tasks found</p>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground">
              {tasks.length === 0
                ? 'Create your first task to get started.'
                : 'Try a different filter or search term.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y">
            {filtered.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                onToggle={handleToggle}
                onEdit={setEditing}
                onDelete={handleDelete}
              />
            ))}
          </ul>
        )}
      </section>

      <TaskDialog open={createOpen} onClose={() => setCreateOpen(false)} defaultDate={today || undefined} />
      <TaskDialog open={!!editing} task={editing} onClose={() => setEditing(null)} />
    </div>
  );
}
