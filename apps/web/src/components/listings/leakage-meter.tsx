'use client';

import { useViewMode } from '@/components/view-mode';
import { AnimatedCircularProgressBar } from '@/components/ui/animated-circular-progress-bar';
import { Progress } from '@/components/ui/progress';
import { money, peekLeft } from '@/lib/copy';
import { bits, leakageUsedPercent, tokens } from '@/lib/format';
import type { Leakage } from '@/lib/records';

/**
 * The leakage meter (E13.3, D4). Technical mode shows spent, reserved and budget in the millibits
 * the contract accounts in (§3.8); reserved bits count against the budget, as on chain. Plain mode
 * shows the same figure as a "peek allowance": how much of what checks may reveal is still left.
 */
export function LeakageMeter({ leakage, compact = false }: { leakage: Leakage; compact?: boolean }) {
  const { mode } = useViewMode();
  const used = leakageUsedPercent(leakage);

  if (mode === 'plain') {
    return (
      <div className="flex items-center gap-3">
        <AnimatedCircularProgressBar
          value={100 - used}
          gaugePrimaryColor="#FF204E"
          gaugeSecondaryColor="color-mix(in oklab, currentColor 12%, transparent)"
          className={compact ? 'size-12 text-[11px]' : 'size-20 text-sm'}
        />
        <div className="grid leading-tight">
          <span className={compact ? 'text-xs font-medium whitespace-nowrap' : 'text-sm font-medium'}>Peek allowance</span>
          <span className="text-xs text-muted-foreground">{peekLeft(mode, leakage)}</span>
          {compact ? null : (
            <span className="pt-1 text-xs text-muted-foreground">
              The seller is paid {money(mode, leakage.price_per_bit)} for each hint a check reveals.
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={compact ? 'w-40' : 'space-y-2'}>
      <Progress value={used} className="h-1.5" />
      {compact ? (
        <p className="pt-1 font-mono text-[10px] text-muted-foreground">{peekLeft(mode, leakage)}</p>
      ) : (
        <dl className="grid grid-cols-2 gap-x-6 gap-y-1 font-mono text-xs sm:grid-cols-4">
          <Cell label="spent" value={bits(leakage.spent_mbits)} />
          <Cell label="reserved" value={bits(leakage.reserved_mbits)} />
          <Cell label="remaining" value={bits(leakage.remaining_mbits)} />
          <Cell label="budget" value={bits(leakage.budget_mbits)} />
          <Cell label="π per bit" value={tokens(leakage.price_per_bit)} />
        </dl>
      )}
    </div>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}
