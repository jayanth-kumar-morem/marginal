import Link from 'next/link';

import { BrandLogo } from '@/components/brand-logo';
import { NAV } from '@/lib/landing';

/** The footer: the mark, the sections again, and what this deployment is. */
export function LandingFooter() {
  return (
    <footer className="border-t border-white/[0.06] py-14">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 md:grid-cols-[1.5fr_1fr_1fr] lg:px-10">
        <div className="text-white">
          <BrandLogo tagline="pay for what's new to you" taglineClassName="text-white/45" />
          <p className="mt-5 max-w-sm text-sm text-white/45">
            Sellers, funds and figures shown in the app are demonstration data.
          </p>
        </div>
        <nav aria-label="Sections" className="grid content-start gap-2 text-sm">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/35">On this page</p>
          {NAV.map((link) => (
            <a key={link.href} href={link.href} className="text-white/60 hover:text-white">
              {link.label}
            </a>
          ))}
        </nav>
        <nav aria-label="App" className="grid content-start gap-2 text-sm">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/35">The app</p>
          <Link href="/access" className="text-white/60 hover:text-white">Enter with a code</Link>
          <Link href="/home?tour=seller" className="text-white/60 hover:text-white">Seller tour</Link>
          <Link href="/home?tour=fund-a" className="text-white/60 hover:text-white">Buyer tour: deal</Link>
          <Link href="/home?tour=fund-b" className="text-white/60 hover:text-white">Buyer tour: no deal</Link>
        </nav>
      </div>
      <p className="mx-auto mt-12 max-w-7xl px-6 font-mono text-[11px] text-white/30 lg:px-10">
        © {new Date().getFullYear()} Marginal · Built on NEAR
      </p>
    </footer>
  );
}
