'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2, MailCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import {
  AuthShell,
  PasswordInput,
  FormError,
  FormSuccess,
  authLabelCls,
  authBtnCls,
} from '@/components/auth/auth-shell';
import { RedirectIfAuthed } from '@/components/auth-provider';

const PASSWORD_MIN = 8;

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Please tell us your name.';
    if (!email.trim()) next.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      next.email = 'Please enter a valid email address.';
    if (password.length < PASSWORD_MIN)
      next.password = `Password must be at least ${PASSWORD_MIN} characters.`;
    if (confirm !== password) next.confirm = 'Passwords do not match.';
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!validate()) return;
    setBusy(true);
    const { error: authError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { display_name: name.trim() },
        emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined,
      },
    });
    setBusy(false);
    if (authError) {
      const msg = authError.message.toLowerCase();
      if (msg.includes('already registered') || msg.includes('already exists')) {
        setError('An account with this email already exists. Try signing in instead.');
      } else {
        setError(authError.message);
      }
      return;
    }
    setSuccess(
      'Account created. We sent a confirmation link to your email — please verify your address, then sign in.'
    );
  };

  const inputErr = (key: string) =>
    'mt-1.5 h-10 w-full rounded-xl border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-all duration-200 hover:border-input focus:outline-none focus:ring-2 focus:ring-ring/20 ' +
    (fieldErrors[key] ? 'border-destructive focus:border-destructive' : 'focus:border-ring');

  return (
    <RedirectIfAuthed>
      <AuthShell
        title="Create your account"
        subtitle="Plan your days with KRYUNNATI Calendar."
        footer={
          <span className="text-muted-foreground">
            Already have an account?{' '}
            <Link
              href="/login"
              className="font-semibold text-primary transition-colors hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
            >
              Sign in
            </Link>
          </span>
        }
      >
        {success ? (
          <div className="space-y-5 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent">
              <MailCheck className="h-6 w-6 text-primary" />
            </span>
            <FormSuccess message={success} />
            <Link href="/login" className={authBtnCls}>
              Go to sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-4">
            <FormError message={error} />
            <div>
              <label htmlFor="reg-name" className={authLabelCls}>
                Name <span className="text-destructive">*</span>
              </label>
              <input
                id="reg-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) setFieldErrors((f) => ({ ...f, name: '' }));
                }}
                placeholder="Your name"
                autoComplete="name"
                aria-invalid={!!fieldErrors.name}
                className={inputErr('name')}
              />
              {fieldErrors.name && (
                <p className="mt-1 text-xs text-destructive">{fieldErrors.name}</p>
              )}
            </div>
            <div>
              <label htmlFor="reg-email" className={authLabelCls}>
                Email <span className="text-destructive">*</span>
              </label>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((f) => ({ ...f, email: '' }));
                }}
                placeholder="you@example.com"
                autoComplete="email"
                aria-invalid={!!fieldErrors.email}
                className={inputErr('email')}
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-destructive">{fieldErrors.email}</p>
              )}
            </div>
            <div>
              <label htmlFor="reg-password" className={authLabelCls}>
                Password <span className="text-destructive">*</span>
              </label>
              <div className="mt-1.5">
                <PasswordInput
                  id="reg-password"
                  value={password}
                  onChange={(v) => {
                    setPassword(v);
                    if (fieldErrors.password) setFieldErrors((f) => ({ ...f, password: '' }));
                  }}
                  placeholder={`At least ${PASSWORD_MIN} characters`}
                  autoComplete="new-password"
                  ariaInvalid={!!fieldErrors.password}
                />
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-destructive">{fieldErrors.password}</p>
              )}
            </div>
            <div>
              <label htmlFor="reg-confirm" className={authLabelCls}>
                Confirm password <span className="text-destructive">*</span>
              </label>
              <div className="mt-1.5">
                <PasswordInput
                  id="reg-confirm"
                  value={confirm}
                  onChange={(v) => {
                    setConfirm(v);
                    if (fieldErrors.confirm) setFieldErrors((f) => ({ ...f, confirm: '' }));
                  }}
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  ariaInvalid={!!fieldErrors.confirm}
                />
              </div>
              {fieldErrors.confirm && (
                <p className="mt-1 text-xs text-destructive">{fieldErrors.confirm}</p>
              )}
            </div>
            <button type="submit" disabled={busy} className={authBtnCls}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {busy ? 'Creating account...' : 'Create account'}
            </button>
          </form>
        )}
      </AuthShell>
    </RedirectIfAuthed>
  );
}
