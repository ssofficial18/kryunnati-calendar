'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun, Trash2, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { clearAllData, updateSettings, useSettings } from '@/lib/store';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/auth-provider';
import { toast } from '@/hooks/use-toast';

export default function SettingsPage() {
  const settings = useSettings();
  const { user, displayName, setDisplayName } = useAuth();
  const [name, setName] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    setName(displayName);
  }, [displayName]);

  const saveName = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      toast({ title: 'Name cannot be empty', description: 'Please enter a display name.' });
      return;
    }
    setSavingName(true);
    if (user) {
      const { error } = await supabase
        .from('profiles')
        .update({ display_name: trimmed })
        .eq('id', user.id);
      if (error) {
        setSavingName(false);
        toast({ title: 'Could not save name', description: 'Please try again in a moment.' });
        return;
      }
      setDisplayName(trimmed);
    }
    updateSettings({ displayName: trimmed });
    setSavingName(false);
    toast({ title: 'Settings saved', description: 'Your display name has been updated.' });
  };

  const handleClear = () => {
    clearAllData();
    setConfirming(false);
    toast({ title: 'All data cleared', description: 'Events, tasks, goals and settings were reset.' });
  };

  const labelCls = 'text-xs font-semibold text-foreground';
  const inputCls =
    'h-10 w-full rounded-xl border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-all duration-200 hover:border-input focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20';

  return (
    <div className="mx-auto max-w-3xl animate-fade-up">
      <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        Settings
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Preferences are stored on this device.
      </p>

      <div className="mt-6 space-y-5">
        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <User className="h-4 w-4 text-primary" /> Profile
          </h2>
          <div className="mt-4">
            <label htmlFor="display-name" className={labelCls}>
              Display name
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="display-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="How should we greet you?"
                className={inputCls}
              />
              <button
                onClick={saveName}
                disabled={savingName}
                className="h-10 shrink-0 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98] disabled:opacity-60"
              >
                {savingName ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            {settings.theme === 'dark' ? (
              <Moon className="h-4 w-4 text-primary" />
            ) : (
              <Sun className="h-4 w-4 text-primary" />
            )}
            Appearance
          </h2>
          <div className="mt-4 flex gap-2">
            {(['light', 'dark'] as const).map((t) => (
              <button
                key={t}
                onClick={() => updateSettings({ theme: t })}
                aria-pressed={settings.theme === t}
                className={cn(
                  'flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border text-sm font-semibold capitalize transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]',
                  settings.theme === t
                    ? 'border-primary bg-accent text-accent-foreground ring-1 ring-primary'
                    : 'text-muted-foreground hover:bg-muted'
                )}
              >
                {t === 'light' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                {t}
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-foreground">Notifications</h2>
          <div className="mt-3 flex items-center justify-between rounded-xl bg-muted px-3.5 py-2.5">
            <div>
              <p className="text-sm font-medium text-foreground">Event reminders</p>
              <p className="text-xs text-muted-foreground">
                Show a banner and play a chime when an event reminder is due.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.notifications}
              onClick={() => updateSettings({ notifications: !settings.notifications })}
              className={cn(
                'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                settings.notifications ? 'bg-primary' : 'bg-muted-foreground/30'
              )}
            >
              <span
                className={cn(
                  'inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200',
                  settings.notifications ? 'translate-x-6' : 'translate-x-1'
                )}
              />
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-destructive/30 bg-card p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-destructive">
            <Trash2 className="h-4 w-4" /> Danger zone
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Permanently remove all events, tasks, goals and settings stored on this device. This
            cannot be undone.
          </p>
          {!confirming ? (
            <button
              onClick={() => setConfirming(true)}
              className="mt-4 h-10 rounded-xl border border-destructive/40 px-4 text-sm font-semibold text-destructive transition-all duration-200 hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
            >
              Clear all data
            </button>
          ) : (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-foreground">
                Are you sure? This cannot be undone.
              </span>
              <button
                onClick={handleClear}
                className="h-9 rounded-xl bg-destructive px-4 text-sm font-semibold text-destructive-foreground shadow-sm transition-all duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98]"
              >
                Yes, delete everything
              </button>
              <button
                onClick={() => setConfirming(false)}
                className="h-9 rounded-xl border px-4 text-sm font-semibold text-foreground transition-all duration-200 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
              >
                Cancel
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
