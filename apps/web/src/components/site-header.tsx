'use client';

import { usePathname } from 'next/navigation';

import { ThemeToggle } from '@/components/theme-toggle';
import { Technical, useViewMode, ViewModeToggle } from '@/components/view-mode';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';
import type { WebConfig } from '@/lib/config';
import { pageTitleForPath } from '@/lib/nav';

/** The top bar: where you are, the Plain/Technical switch, and the theme. */
export function SiteHeader({ config }: { config: WebConfig }) {
  const pathname = usePathname() ?? '/';
  const { mode } = useViewMode();
  const { title, section } = pageTitleForPath(mode, pathname);

  return (
    <header className="sticky top-0 z-20 flex h-(--header-height) shrink-0 items-center gap-2 border-b bg-background/80 backdrop-blur-md transition-[width,height] ease-linear">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
        {section ? (
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground sm:inline">
            {section} /
          </span>
        ) : null}
        <h1 className="truncate text-base font-medium">{title}</h1>
        <div className="ml-auto flex items-center gap-2">
          <Technical>
            <Badge variant="outline" className="hidden font-mono text-[10px] lg:inline-flex">
              {config.network} · policy v{config.policyVersion}
            </Badge>
          </Technical>
          <ViewModeToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
