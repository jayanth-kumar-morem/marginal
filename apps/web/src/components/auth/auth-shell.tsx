import Link from 'next/link';
import type { ReactNode } from 'react';

import { AuthHeroSequence } from '@/components/auth/auth-hero-sequence';
import { BrandLogo } from '@/components/brand-logo';

/**
 * The access page's split screen (ported from eu-ai-act-gov's `auth-shell`): the form on the left
 * over a soft brand glow, and on the right a looping sequence of what Marginal does. The remote
 * photographs and testimonial cards of the original are gone: the CSP allows no remote images, and
 * Marginal has no customers to quote.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="dark flex min-h-svh w-full flex-col bg-[#070a14] text-white md:flex-row">
      <section className="relative flex flex-1 flex-col overflow-hidden px-6 py-8 sm:px-10 md:px-12">
        <div className="bg-aurora absolute inset-0 opacity-60" />
        <div className="bg-grid absolute inset-0 opacity-50" />
        <div className="bg-noise absolute inset-0" />

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center">
          <Link href="/" aria-label="Marginal, home" className="animate-element animate-delay-100 mb-10 inline-flex w-full max-w-md">
            <BrandLogo tagline="pay for what's new to you" taglineClassName="text-white/45" />
          </Link>
          <div className="w-full max-w-md">{children}</div>
        </div>

        <p className="animate-element animate-delay-700 relative z-10 text-center font-mono text-[11px] text-white/35">
          © {new Date().getFullYear()} Marginal · Built on NEAR
        </p>
      </section>

      <section className="relative hidden flex-1 p-4 md:block">
        <div className="animate-slide-right animate-delay-300 relative h-full w-full overflow-hidden rounded-3xl border border-white/10 bg-[#0b0014]">
          <div className="bg-aurora absolute inset-0" />
          <div className="bg-scanlines absolute inset-0 opacity-40" />
          <AuthHeroSequence className="absolute inset-0 z-10" />
        </div>
      </section>
    </div>
  );
}
