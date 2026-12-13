import { Suspense, type ReactNode } from 'react';

import { AppSidebar } from '@/components/app-sidebar';
import { SiteHeader } from '@/components/site-header';
import { TourDock } from '@/components/tour/tour-dock';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { loadConfig } from '@/lib/config.server';

export default function AppLayout({ children }: { children: ReactNode }) {
  const config = loadConfig();
  return (
    <SidebarProvider
      style={
        {
          '--sidebar-width': 'calc(var(--spacing) * 68)',
          '--header-height': 'calc(var(--spacing) * 12)',
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" config={{ rpcUrl: config.rpcUrl, token: config.token, network: config.network }} />
      <SidebarInset>
        <SiteHeader config={config} />
        <div className="flex flex-1 flex-col">{children}</div>
        <Suspense fallback={null}>
          <TourDock />
        </Suspense>
      </SidebarInset>
    </SidebarProvider>
  );
}
