'use client';

import { useViewMode } from '@/components/view-mode';
import { Badge } from '@/components/ui/badge';
import { jobState, listingStatus } from '@/lib/copy';
import { statusNote } from '@/lib/listings';

const GOOD = 'border-success/40 bg-success/10 text-success';
const ALERT = 'border-brand-primary/40 bg-brand-primary/10 text-brand-primary';
const QUIET = 'border-muted-foreground/30 bg-muted text-muted-foreground';
const PENDING = 'border-amber-600/40 bg-amber-600/10 text-amber-700 dark:text-amber-400';
const MOVING = 'border-sky-600/40 bg-sky-600/10 text-sky-700 dark:text-sky-400';

/** A listing's state, coloured by what it means for a buyer (§3.5's listing state machine). */
export function StatusBadge({ status }: { status: string }) {
  const { mode } = useViewMode();
  const { appraisable } = statusNote(status);
  const tone =
    status === 'Held' ? ALERT : status === 'Exhausted' || status === 'SoldOut' ? QUIET : appraisable ? GOOD : PENDING;
  return (
    <Badge variant="outline" className={`text-[11px] ${mode === 'technical' ? 'font-mono uppercase' : ''} ${tone}`}>
      {listingStatus(mode, status)}
    </Badge>
  );
}

/** A job's state, on the same scale: terminal-good, terminal-neutral, in-flight. */
export function JobStateBadge({ state }: { state: string }) {
  const { mode } = useViewMode();
  const tone =
    state === 'Deal' || state === 'Final'
      ? GOOD
      : state === 'Timeout' || state === 'Revoked' || state === 'DeliveryFailure'
        ? ALERT
        : state === 'NoDeal' || state === 'Restricted' || state === 'InputRejected'
          ? QUIET
          : MOVING;
  return (
    <Badge variant="outline" className={`text-[11px] ${mode === 'technical' ? 'font-mono uppercase' : ''} ${tone}`}>
      {jobState(mode, state)}
    </Badge>
  );
}
