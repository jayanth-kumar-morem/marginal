'use client';

import { ThemeProvider } from 'next-themes';

import { Toaster } from '@/components/ui/sonner';
import { WalletProvider } from '@/components/wallet';
import { ViewModeProvider } from '@/components/view-mode';
import type { WebConfig } from '@/lib/config';
import type { ViewMode } from '@/lib/view-mode';

/**
 * Everything the tree needs on the client: Plain or Technical (E20.5), the theme (the tokens in `globals.css` define both modes,
 * so this is what makes dark mode real), the wallet, and one toaster.
 *
 * `config` is read on the server from the deploy manifest and passed down, so the browser never
 * guesses which contracts it is talking to.
 */
export function Providers({
  config,
  mode,
  children,
}: {
  config: WebConfig;
  mode: ViewMode;
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      <ViewModeProvider initial={mode}>
        <WalletProvider config={config}>
          {children}
          <Toaster closeButton richColors />
        </WalletProvider>
      </ViewModeProvider>
    </ThemeProvider>
  );
}
