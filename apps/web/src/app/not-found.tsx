import Link from 'next/link';

/** Anything the site does not have: a wrong address, or a report, check or room that isn't on record. */
export default function NotFound() {
  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center gap-5 overflow-hidden px-6 text-center">
      <div className="bg-aurora pointer-events-none absolute inset-0 opacity-50" />
      <p className="relative font-mono text-[11px] uppercase tracking-[0.24em] text-brand-primary">Not found</p>
      <h1 className="relative text-4xl font-semibold tracking-tight md:text-5xl">
        Nothing here <span className="font-serif font-normal italic">on record.</span>
      </h1>
      <p className="relative max-w-md text-sm leading-6 text-muted-foreground">
        Every page is read live from the public record. If a report, check or room isn&rsquo;t there, there&rsquo;s no
        page for it.
      </p>
      <div className="relative flex gap-3">
        <Link href="/home" className="rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-primary/90">
          Go home
        </Link>
        <Link href="/" className="rounded-xl border px-5 py-2.5 text-sm font-medium hover:bg-muted">
          About Marginal
        </Link>
      </div>
    </main>
  );
}
