import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { Geist, Geist_Mono, Instrument_Serif, Space_Grotesk } from 'next/font/google';

import { Providers } from '@/components/providers';
import { loadConfig } from '@/lib/config.server';
import { parseViewMode, VIEW_COOKIE } from '@/lib/view-mode';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });
const spaceGrotesk = Space_Grotesk({
  variable: '--font-space-grotesk',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});
const instrumentSerif = Instrument_Serif({
  variable: '--font-instrument-serif',
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
});

const siteUrl = process.env.MARGINAL_SITE_URL ?? 'http://localhost:3100';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Marginal',
    template: '%s · Marginal',
  },
  description:
    "A private marketplace for research, tips and data. You pay only for what's new to you.",
  applicationName: 'Marginal',
  openGraph: {
    type: 'website',
    siteName: 'Marginal',
    title: "Marginal: pay only for what you didn't already know",
    description:
      "Your notes and the seller's report meet in a private room. Only a price comes out, then the room forgets both.",
  },
  twitter: { card: 'summary_large_image' },
};

// The configuration belongs to a deployment, not to a build, so nothing under this layout is
// prerendered: a static `/` or 404 would carry whatever accounts the build machine happened to
// have, and `next build` would refuse to run at all on a machine that has none.
export const dynamic = 'force-dynamic';

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Read once per request, on the server, from the deploy manifest (SDD §3.24).
  const config = loadConfig();
  // Plain or Technical, from the visitor's cookie, so the first paint is already right.
  const mode = parseViewMode((await cookies()).get(VIEW_COOKIE)?.value);
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} ${instrumentSerif.variable} antialiased`}
      >
        <Providers config={config} mode={mode}>
          {children}
        </Providers>
      </body>
    </html>
  );
}
