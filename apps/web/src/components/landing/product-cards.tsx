/**
 * Small, faithful mock-ups of the app's own cards, for the landing page's hero and trust section.
 * They are drawn from the same tokens as the app, so they always look like the product.
 */
import { IconCheck, IconLock, IconReceipt2, IconRefresh } from '@tabler/icons-react';

import { cn } from '@/lib/utils';

function Frame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-white/10 bg-white/[0.06] p-1 shadow-[0_3rem_4rem_1rem_rgba(0,0,0,0.5)] backdrop-blur-2xl',
        className,
      )}
    >
      <div className="rounded-xl border border-white/[0.06] bg-[#0d1224] p-5">{children}</div>
    </div>
  );
}

/** "Result: Deal" — what a buyer sees when the report was new to them. */
export function ResultCard({ className }: { className?: string }) {
  return (
    <Frame className={className}>
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">
          Check · Fund A
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
          <IconCheck className="size-3" /> Deal
        </span>
      </div>
      <p className="mt-4 font-serif text-3xl italic text-white">78% new to you</p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-brand-primary to-brand-secondary" />
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-3 text-xs">
        <div>
          <dt className="text-white/45">Asking price</dt>
          <dd className="font-mono text-sm text-white">$350</dd>
        </div>
        <div>
          <dt className="text-white/45">You pay</dt>
          <dd className="font-mono text-sm text-white">$350</dd>
        </div>
      </dl>
      <p className="mt-4 flex items-center gap-2 text-xs text-white/55">
        <IconLock className="size-3.5 text-brand-primary" /> Memo delivered, fingerprint matches
      </p>
    </Frame>
  );
}

/** The deletion receipt, as a ticket. */
export function ReceiptCard({ className }: { className?: string }) {
  return (
    <Frame className={className}>
      <div className="flex items-center gap-2 text-white">
        <IconReceipt2 className="size-4 text-brand-primary" />
        <span className="text-sm font-medium">Deletion receipt</span>
      </div>
      <div className="my-4 border-t border-dashed border-white/15" />
      <ul className="space-y-2 text-xs text-white/65">
        {['Your notes: deleted', "Seller's report: deleted", 'Signed by the private room'].map((line) => (
          <li key={line} className="flex items-center gap-2">
            <IconCheck className="size-3.5 text-emerald-300" />
            {line}
          </li>
        ))}
      </ul>
      <p className="mt-4 font-mono text-[10px] text-white/35">receipt 9f3a…c41e · on NEAR</p>
    </Frame>
  );
}

/** "No deal" — a full refund. */
export function RefundCard({ className }: { className?: string }) {
  return (
    <Frame className={className}>
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">
          Check · Fund B
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-medium text-white/80">
          <IconRefresh className="size-3" /> Money back
        </span>
      </div>
      <p className="mt-4 font-serif text-3xl italic text-white">12% new to you</p>
      <p className="mt-2 text-xs text-white/55">You already knew most of this, so there was no deal. Only the small checking fee was kept.</p>
    </Frame>
  );
}
