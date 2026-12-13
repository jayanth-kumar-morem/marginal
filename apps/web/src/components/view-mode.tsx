'use client';

import { createContext, useCallback, useContext, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { IconBook2, IconCode } from '@tabler/icons-react';

import { cn } from '@/lib/utils';
import { pick, viewCookie, type ViewMode, type Worded } from '@/lib/view-mode';

interface ViewModeState {
  readonly mode: ViewMode;
  setMode(mode: ViewMode): void;
}

const ViewModeContext = createContext<ViewModeState>({ mode: 'plain', setMode: () => undefined });

/**
 * Plain or Technical for the whole tree (E20.5). Changing it writes the cookie and refreshes the
 * server components, so pages rendered on the server switch too.
 */
export function ViewModeProvider({ initial, children }: { initial: ViewMode; children: React.ReactNode }) {
  const [mode, setLocal] = useState<ViewMode>(initial);
  const router = useRouter();
  const [, startTransition] = useTransition();
  const setMode = useCallback(
    (next: ViewMode) => {
      document.cookie = viewCookie(next);
      setLocal(next);
      startTransition(() => router.refresh());
    },
    [router],
  );
  const value = useMemo(() => ({ mode, setMode }), [mode, setMode]);
  return <ViewModeContext.Provider value={value}>{children}</ViewModeContext.Provider>;
}

export function useViewMode(): ViewModeState {
  return useContext(ViewModeContext);
}

/** Renders its children in Technical mode only. */
export function Technical({ children }: { children: React.ReactNode }) {
  return useViewMode().mode === 'technical' ? <>{children}</> : null;
}

/** Renders its children in Plain mode only. */
export function Plain({ children }: { children: React.ReactNode }) {
  return useViewMode().mode === 'plain' ? <>{children}</> : null;
}

/** One string in the current register. */
export function Say({ w }: { w: Worded }) {
  return <>{pick(useViewMode().mode, w)}</>;
}

/** The header's switch: a two-segment control. */
export function ViewModeToggle({ className }: { className?: string }) {
  const { mode, setMode } = useViewMode();
  const options: { value: ViewMode; label: string; Icon: typeof IconBook2 }[] = [
    { value: 'plain', label: 'Plain', Icon: IconBook2 },
    { value: 'technical', label: 'Technical', Icon: IconCode },
  ];
  return (
    <div
      role="radiogroup"
      aria-label="How much detail to show"
      className={cn('relative inline-flex rounded-full border bg-muted/50 p-0.5 text-xs', className)}
    >
      {options.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={mode === value}
          onClick={() => mode !== value && setMode(value)}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
            mode === value
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          <Icon className="size-3.5" />
          {label}
        </button>
      ))}
    </div>
  );
}
