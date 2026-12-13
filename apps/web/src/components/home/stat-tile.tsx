import type { ReactNode } from 'react';

import { BorderBeam } from '@/components/ui/border-beam';
import { NumberTicker } from '@/components/ui/number-ticker';
import { cn } from '@/lib/utils';

/** One number on `/home`, counting up from zero once. The hero tile gets a moving border. */
export function StatTile({
  icon,
  label,
  value,
  note,
  prefix = '',
  suffix = '',
  hero = false,
  className,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  note: string;
  prefix?: string;
  suffix?: string;
  hero?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-card p-5 transition-colors hover:border-brand-primary/40',
        hero && 'bg-gradient-to-br from-brand-primary/12 via-card to-brand-dark/25 p-7',
        className,
      )}
    >
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="text-sm font-medium">{label}</span>
        <span className="rounded-lg border bg-background/50 p-1.5 text-brand-primary">{icon}</span>
      </div>
      <div>
        <p className={cn('font-display font-semibold tracking-tight tabular-nums', hero ? 'text-6xl md:text-7xl' : 'text-4xl')}>
          {prefix}
          <NumberTicker value={value} className="text-inherit" />
          <span className="text-[0.45em] font-normal text-muted-foreground">{suffix}</span>
        </p>
        <p className="pt-1 text-xs text-muted-foreground">{note}</p>
      </div>
      {hero ? <BorderBeam size={120} duration={9} colorFrom="#FF204E" colorTo="#A0153E" /> : null}
    </div>
  );
}
