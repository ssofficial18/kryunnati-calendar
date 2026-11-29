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
  FormSuccess,
  authLabelCls,
  authBtnCls,
} from '@/components/auth/auth-shell';

const PASSWORD_MIN = 8;

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < PASSWORD_MIN) {
      setError(`Password must be at least ${PASSWORD_MIN} characters.`);
      return;
    }
    if (confirm !== password) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    const { error: authError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (authError) {
      setError(
        'This reset link is invalid or has expired. Please request a new one from the forgot password page.'
      );
      return;
    }
    setSuccess('Password updated. You can now sign in with your new password.');
    setTimeout(() => router.replace('/login'), 2500);
  };

  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Set a new password for your account."
      footer={
        <span className="text-muted-foreground">
          <Link
            href="/login"
            className="font-semibold text-primary transition-colors hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
          >
            Back to sign in
          </Link>
        </span>
      }
    >
      {success ? (
        <FormSuccess message={success} />
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <FormError message={error} />
          <div>
            <label htmlFor="rp-password" className={authLabelCls}>
              New password
            </label>
            <div className="mt-1.5">
              <PasswordInput
                id="rp-password"
                value={password}
                onChange={setPassword}
                placeholder={`At least ${PASSWORD_MIN} characters`}
                autoComplete="new-password"
              />
            </div>
          </div>
          <div>
            <label htmlFor="rp-confirm" className={authLabelCls}>
              Confirm new password
            </label>
            <div className="mt-1.5">
              <PasswordInput
                id="rp-confirm"
                value={confirm}
                onChange={setConfirm}
                placeholder="Repeat your new password"
                autoComplete="new-password"
              />
            </div>
          </div>
          <button type="submit" disabled={busy} className={authBtnCls}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {busy ? 'Updating...' : 'Update password'}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
