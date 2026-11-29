'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import {
  AuthShell,
  PasswordInput,
  FormError,
  authLabelCls,
  authBtnCls,
} from '@/components/auth/auth-shell';
import { RedirectIfAuthed } from '@/components/auth-provider';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setBusy(true);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (authError) {
      setBusy(false);
      if (authError.message.toLowerCase().includes('email not confirmed')) {
        setError('Please verify your email first. Check your inbox for the confirmation link.');
      } else {
        setError('Incorrect email or password. Please try again.');
      }
      return;
    }
    router.replace('/');
  };

  return (
    <RedirectIfAuthed>
      <AuthShell
        title="Welcome back"
        subtitle="Sign in to your calendar, tasks and goals."
        footer={
          <span className="text-muted-foreground">
            New here?{' '}
            <Link
              href="/register"
              className="font-semibold text-primary transition-colors hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
            >
              Create an account
            </Link>
          </span>
        }
      >
        <form onSubmit={submit} noValidate className="space-y-4">
          <FormError message={error} />
          <div>
            <label htmlFor="login-email" className={authLabelCls}>
              Email
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              className="mt-1.5 h-10 w-full rounded-xl border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-all duration-200 hover:border-input focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className={authLabelCls}>
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-primary transition-colors hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
              >
                Forgot password?
              </Link>
            </div>
            <div className="mt-1.5">
              <PasswordInput
                id="login-password"
                value={password}
                onChange={setPassword}
                placeholder="Your password"
                autoComplete="current-password"
              />
            </div>
          </div>
          <button type="submit" disabled={busy} className={authBtnCls}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {busy ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </AuthShell>
    </RedirectIfAuthed>
  );
}
