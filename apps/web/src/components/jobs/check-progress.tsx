'use client';

import { motion } from 'motion/react';
import { IconCheck, IconReceipt } from '@tabler/icons-react';

import { useViewMode } from '@/components/view-mode';
import { stageLabel, term } from '@/lib/copy';
import { short } from '@/lib/format';
import { STAGES } from '@/lib/jobs';
import { cn } from '@/lib/utils';

/** The four stages of a check, ticked off in order. */
export function CheckProgress({ done }: { done: number }) {
  const { mode } = useViewMode();
  return (
    <ol className="grid gap-3 sm:grid-cols-4">
      {STAGES.map((stage, index) => {
        const reached = index < done;
        return (
          <motion.li
            key={stage}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.12 }}
            className={cn('relative rounded-2xl border p-4', reached ? 'bg-card' : 'border-dashed bg-transparent opacity-60')}
          >
            <span
              className={cn(
                'flex size-7 items-center justify-center rounded-full font-mono text-xs',
                reached ? 'bg-brand-primary text-white' : 'border text-muted-foreground',
              )}
            >
              {reached ? <IconCheck className="size-4" /> : index + 1}
            </span>
            <p className="pt-3 text-sm font-medium">{stageLabel(mode, stage)}</p>
          </motion.li>
        );
      })}
    </ol>
  );
}

/** The deletion receipt, as a ticket: the room's own certificate hashes, recorded on chain. */
export function ReceiptTicket({ hashes, jobId }: { hashes: readonly string[]; jobId: number }) {
  const { mode } = useViewMode();
  if (hashes.length === 0) return null;
  return (
    <div data-tour="receipt" className="ticket-edge relative overflow-hidden rounded-2xl border bg-gradient-to-r from-card via-card to-brand-primary/10">
      <div className="grid gap-4 p-6 sm:grid-cols-[auto_1fr_auto] sm:items-center">
        <span className="flex size-12 items-center justify-center rounded-xl bg-brand-primary/15 text-brand-primary">
          <IconReceipt className="size-6" />
        </span>
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-brand-primary">{term(mode, 'certificate')}</p>
          <p className="pt-1 font-serif text-2xl">
            {mode === 'technical' ? 'Recorded with the settlement' : 'The room deleted what it saw.'}
          </p>
          <p className="pt-1 text-sm text-muted-foreground">
            {mode === 'technical'
              ? 'Forget-certificate hashes, one per assigned room.'
              : 'Both the report and the buyer’s notes. This receipt is kept on the public record, for good.'}
          </p>
        </div>
        <div className="border-t border-dashed pt-3 font-mono text-[11px] text-muted-foreground sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
          <p>No. {jobId}</p>
          {hashes.map((hash) => (
            <p key={hash}>{short(hash, 8)}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
