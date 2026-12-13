'use client';

import { useState } from 'react';
import Link from 'next/link';
import { IconArrowRight, IconKey, IconLoader2 } from '@tabler/icons-react';

import { cn } from '@/lib/utils';

/**
 * The one field the access page asks for. The code goes to `/api/access`, which sets the pass
 * cookie; the page then loads wherever the visitor was going.
 */
export function AccessForm({ next, closed }: { next: string; closed: string | null }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(closed);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch('/api/access', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code, next }),
      });
      const body = (await response.json()) as { next?: string; error?: string };
      if (!response.ok || body.next === undefined) {
        setError(body.error ?? 'Something went wrong. Please try again.');
        setBusy(false);
        return;
      }
      window.location.assign(body.next);
    } catch {
      setError('Could not reach the server. Check your connection and try again.');
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="animate-element animate-delay-200">
        <h1 className="text-4xl leading-tight font-semibold tracking-tight md:text-5xl">
          Enter your <span className="font-serif font-normal italic">access code</span>
        </h1>
        <p className="mt-3 text-white/60">
          Access is by invitation. Enter the code you were given to look around, take a guided tour, or
          try it with your own NEAR wallet.
        </p>
      </div>

      <form onSubmit={submit} className="animate-element animate-delay-300 flex flex-col gap-4" noValidate>
        <label htmlFor="access-code" className="text-sm font-medium text-white/70">
          Access code
        </label>
        <div
          className={cn(
            'flex items-center gap-3 rounded-2xl border bg-white/5 px-4 backdrop-blur-sm transition-colors focus-within:border-primary/60 focus-within:bg-primary/5 focus-within:ring-2 focus-within:ring-primary/40',
            error ? 'border-destructive/70' : 'border-white/15',
          )}
        >
          <IconKey className="size-5 shrink-0 text-white/40" />
          <input
            id="access-code"
            name="code"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            autoFocus
            required
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="e.g. sunrise-42"
            aria-invalid={error !== null}
            aria-describedby={error ? 'access-error' : undefined}
            className="h-14 w-full bg-transparent font-mono text-base text-white placeholder:text-white/30 focus:outline-none"
          />
        </div>
        {error ? (
          <p id="access-error" role="alert" className="text-sm text-[#ff8aa2]">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={busy || code.trim() === '' || closed !== null}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary font-medium text-primary-foreground transition hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#070a14] focus-visible:outline-none disabled:opacity-50"
        >
          {busy ? <IconLoader2 className="size-4 animate-spin" /> : null}
          {busy ? 'Checking…' : 'Continue'}
          {busy ? null : <IconArrowRight className="size-4" />}
        </button>
      </form>

      <p className="animate-element animate-delay-400 text-sm text-white/45">
        No code? Ask whoever shared Marginal with you, or{' '}
        <Link href="/" className="text-white/75 underline-offset-4 hover:underline">
          read how it works
        </Link>{' '}
        first.
      </p>
    </div>
  );
}
