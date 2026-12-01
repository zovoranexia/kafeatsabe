'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { Button, ErrorNote, Field, Input } from '@/components/admin/ui';
import { Logo } from '@/components/Logo';
import { useAdmin } from '@/lib/admin/auth';

export default function LoginPage() {
  const { login, status } = useAdmin();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (status === 'authed') router.replace('/admin');
  }, [status, router]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(email, password);
      router.replace('/admin');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl border border-espresso/12 bg-white/80 p-8 shadow-[0_30px_80px_-40px_rgba(42,27,20,0.5)]">
        <Logo size={64} className="mb-3" />
        <p className="font-display text-3xl font-semibold">
          Kafe <span className="text-terracotta">Atsabe</span>
        </p>
        <p className="mt-1 text-sm text-espresso/60">Backoffice sign in</p>
        <div className="mt-7 space-y-4">
          <Field label="Email">
            <Input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
          </Field>
          <Field label="Password">
            <Input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          {error && <ErrorNote message={error} />}
          <Button type="submit" disabled={busy} className="w-full !py-2.5">
            {busy ? 'Signing in…' : 'Sign in'}
          </Button>
        </div>
      </form>
    </main>
  );
}
