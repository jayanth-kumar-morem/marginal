import type { ReactNode } from 'react';

import { IllustrationDefs } from '@/components/landing/illustrations';

/**
 * The public pages are always dark, whatever the visitor's theme: the landing page is designed as
 * one cinematic surface. `dark` scopes the tokens to this subtree only.
 */
export default function LandingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="dark min-h-svh bg-[#070a14] text-white selection:bg-brand-primary/40">
      <IllustrationDefs />
      {children}
    </div>
  );
}
