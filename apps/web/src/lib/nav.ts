/**
 * The app's navigation (E20.6): three groups, each item named in both registers through `copy.ts`.
 * The sidebar and the header both read this, so a page's title can never disagree with its link.
 */
import { term, type Term } from "./copy";
import type { ViewMode } from "./view-mode";

export type NavIcon = "home" | "store" | "upload" | "list" | "math" | "room" | "shield";

export interface NavItem {
  readonly term: Term;
  readonly href: string;
  readonly icon: NavIcon;
}

export interface NavGroup {
  readonly term: Term;
  readonly items: readonly NavItem[];
}

/** `/agents` is deliberately absent: M1 cut it, and approving a parked job is a button on the job. */
export const NAV: readonly NavGroup[] = [
  {
    term: "explore",
    items: [
      { term: "home", href: "/home", icon: "home" },
      { term: "listings", href: "/listings", icon: "store" },
      { term: "sell", href: "/sell", icon: "upload" },
      { term: "jobs", href: "/jobs", icon: "list" },
    ],
  },
  {
    term: "trust",
    items: [
      { term: "verify", href: "/verify", icon: "math" },
      { term: "rooms", href: "/rooms", icon: "room" },
    ],
  },
  { term: "oversight", items: [{ term: "compliance", href: "/compliance", icon: "shield" }] },
];

/** Whether `href` is the page at `pathname` or one of its children. */
export function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * A label for the current path, so the header needs no title prop. The singular routes belong to
 * their list: `/listing/3` is a report for sale, and `/appraise/3` is its own step.
 */
export function pageTitleForPath(mode: ViewMode, pathname: string): { title: string; section?: string } {
  for (const group of NAV) {
    for (const item of group.items) {
      if (isActive(pathname, item.href)) return { title: term(mode, item.term), section: term(mode, group.term) };
    }
  }
  const explore = term(mode, "explore");
  if (pathname.startsWith("/listing/")) return { title: term(mode, "listing"), section: explore };
  if (pathname.startsWith("/appraise/")) return { title: term(mode, "appraise"), section: explore };
  return { title: "Marginal" };
}
