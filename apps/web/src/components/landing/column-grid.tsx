import { cn } from '@/lib/utils';

/**
 * Full-height vertical rules behind a section, five columns wide: the backdrop every block of the
 * landing page sits on (after cms-landing's `BackgroundGrid`).
 */
export function ColumnGrid({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 mx-auto grid max-w-7xl grid-cols-4 px-6 md:grid-cols-5 lg:px-10',
        className,
      )}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          className={cn(
            'border-l border-white/[0.06] last:border-r',
            index === 4 && 'hidden md:block',
          )}
        />
      ))}
    </div>
  );
}

/** A section's eyebrow: a small mono label with a brand tick. */
export function Kicker({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        'flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-white/55',
        className,
      )}
    >
      <span className="inline-block size-1.5 rounded-full bg-brand-primary shadow-[0_0_12px_2px] shadow-brand-primary/60" />
      {children}
    </p>
  );
}
