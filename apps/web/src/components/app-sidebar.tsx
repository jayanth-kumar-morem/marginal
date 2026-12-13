'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  IconBuildingStore,
  IconCalculator,
  IconCpu,
  IconFileUpload,
  IconHome2,
  IconListDetails,
  IconRoute,
  IconShieldCheck,
} from '@tabler/icons-react';

import { BrandLogo } from '@/components/brand-logo';
import { NavUser } from '@/components/nav-user';
import { useViewMode } from '@/components/view-mode';
import { BorderBeam } from '@/components/ui/border-beam';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { term } from '@/lib/copy';
import type { WebConfig } from '@/lib/config';
import { PERSONAS } from '@/lib/landing';
import { isActive, NAV, type NavIcon } from '@/lib/nav';

const ICONS: Record<NavIcon, React.ComponentType<{ className?: string }>> = {
  home: IconHome2,
  store: IconBuildingStore,
  upload: IconFileUpload,
  list: IconListDetails,
  math: IconCalculator,
  room: IconCpu,
  shield: IconShieldCheck,
};

/** The three guided tours, one tap from anywhere in the app. */
function TourCard() {
  return (
    <div className="relative overflow-hidden rounded-xl border border-sidebar-border bg-gradient-to-br from-brand-primary/12 via-transparent to-brand-dark/25 p-3 group-data-[collapsible=icon]:hidden">
      <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-brand-primary">
        <IconRoute className="size-3" /> Guided tours
      </p>
      <p className="pt-1.5 font-serif text-lg leading-tight italic">See it through someone&rsquo;s eyes</p>
      <ul className="mt-2 grid gap-1">
        {PERSONAS.map((persona) => (
          <li key={persona.id}>
            <Link
              href={`/home?tour=${persona.id}`}
              className="flex items-center justify-between rounded-md px-2 py-1 text-xs text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
            >
              <span className="font-medium">{persona.name}</span>
              <span className="truncate pl-2 text-[10px] text-muted-foreground">{persona.outcome}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AppSidebar({
  config,
  ...props
}: React.ComponentProps<typeof Sidebar> & { config: Pick<WebConfig, 'rpcUrl' | 'token' | 'network'> }) {
  const pathname = usePathname() ?? '';
  const { mode } = useViewMode();
  return (
    <Sidebar collapsible="offcanvas" variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="h-12 data-[slot=sidebar-menu-button]:p-1.5! hover:bg-transparent active:bg-transparent"
            >
              <Link href="/home" aria-label="Marginal, home">
                <BrandLogo tagline="pay for what's new to you" />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {NAV.map((group) => (
          <SidebarGroup key={group.term}>
            <SidebarGroupLabel className="font-mono text-[10px] uppercase tracking-[0.16em]">
              {term(mode, group.term)}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const active = isActive(pathname, item.href);
                  const Icon = ICONS[item.icon];
                  const label = term(mode, item.term);
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton asChild isActive={active} tooltip={label} className="relative overflow-hidden">
                        <Link href={item.href}>
                          <Icon className="size-4" />
                          <span>{label}</span>
                          {active ? <BorderBeam size={40} duration={6} colorFrom="#FF204E" colorTo="#5D0E41" /> : null}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="gap-3">
        <TourCard />
        <NavUser rpcUrl={config.rpcUrl} token={config.token} network={config.network} />
      </SidebarFooter>
    </Sidebar>
  );
}
