import type { Metadata } from 'next';

import { ClosingCta } from '@/components/landing/cta';
import { Faq } from '@/components/landing/faq';
import { LandingFooter } from '@/components/landing/footer';
import { LandingHeader } from '@/components/landing/header';
import { LookInside } from '@/components/landing/look-inside';
import { Hero } from '@/components/landing/hero';
import { HowItWorks } from '@/components/landing/how-it-works';
import { Paradox } from '@/components/landing/paradox';
import { Scenarios } from '@/components/landing/scenarios';
import { Trust } from '@/components/landing/trust';
import { WhoItsFor } from '@/components/landing/who-its-for';

export const metadata: Metadata = {
  title: { absolute: "Marginal: pay only for what you didn't already know" },
  description:
    "A private marketplace for research, tips and data. Your notes and the seller's report are " +
    "compared in a private room, and you pay only for what's new to you.",
};

/** The public landing page (E20.2). */
export default function LandingPage() {
  return (
    <>
      <LandingHeader />
      <main>
        <Hero />
        <Paradox />
        <HowItWorks />
        <LookInside />
        <WhoItsFor />
        <Scenarios />
        <Trust />
        <Faq />
        <ClosingCta />
      </main>
      <LandingFooter />
    </>
  );
}
