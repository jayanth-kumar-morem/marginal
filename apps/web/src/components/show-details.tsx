'use client';

/**
 * The protocol record behind a plain explanation (E20.5).
 *
 * Technical mode shows its children directly, as the page always did. Plain mode tucks them into a
 * "Show the details" disclosure, so the full record is one click away for a curious reader and out
 * of the way for everyone else. The same component carries the "Advanced settings" of a form: the
 * fields keep working with their defaults whether or not the disclosure is open.
 */
import { useViewMode } from '@/components/view-mode';

export function ShowDetails({
  summary = 'Show the details',
  hint,
  children,
}: {
  summary?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  const { mode } = useViewMode();
  if (mode === 'technical') return <>{children}</>;
  return (
    <details className="group rounded-2xl border bg-card/50 p-5">
      <summary className="cursor-pointer list-none text-sm font-medium text-muted-foreground group-open:text-foreground">
        {summary} {hint === undefined ? null : <span className="text-xs">({hint})</span>}
      </summary>
      <div className="space-y-4 pt-5">{children}</div>
    </details>
  );
}
