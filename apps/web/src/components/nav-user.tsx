'use client';

import { useEffect, useState } from 'react';
import { IconLogout, IconWallet } from '@tabler/icons-react';

import { useViewMode } from '@/components/view-mode';
import { useWallet } from '@/components/wallet';
import { Button } from '@/components/ui/button';
import { SidebarMenu, SidebarMenuItem } from '@/components/ui/sidebar';
import { chainClient } from '@/lib/chain';
import { money } from '@/lib/copy';
import { account } from '@/lib/format';
import { accountHue as hue, tokenBalance } from '@/lib/wallets';

/**
 * Who is signed in: a NEAR account, or nobody. There is no account system of our own — the wallet
 * is the identity, and the contracts only ever see an account id. A connected account shows its
 * test-dollar balance, read straight from the token contract.
 */
export function NavUser({ rpcUrl, token, network }: { rpcUrl: string; token: string; network: string }) {
  const wallet = useWallet();
  const { mode } = useViewMode();
  const [balance, setBalance] = useState<string | null>(null);

  useEffect(() => {
    setBalance(null);
    if (wallet.accountId === null || token === '') return;
    let live = true;
    tokenBalance(chainClient(rpcUrl), token, wallet.accountId)
      .then((value) => live && setBalance(value))
      .catch(() => live && setBalance(null));
    return () => {
      live = false;
    };
  }, [wallet.accountId, rpcUrl, token]);

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        {wallet.accountId === null ? (
          <Button
            variant="outline"
            className="w-full justify-start gap-2 rounded-xl"
            disabled={!wallet.available || !wallet.ready}
            onClick={wallet.connect}
          >
            <IconWallet className="size-4" />
            {wallet.available ? 'Connect a NEAR wallet' : 'No wallet on this network'}
          </Button>
        ) : (
          <div className="flex w-full items-center gap-2.5 rounded-xl border bg-sidebar-accent/40 px-2 py-2">
            <span
              aria-hidden="true"
              className="size-8 shrink-0 rounded-full"
              style={{
                background: `conic-gradient(from 90deg, hsl(${hue(wallet.accountId)} 80% 55%), #FF204E, hsl(${(hue(wallet.accountId) + 120) % 360} 70% 45%))`,
              }}
            />
            <div className="grid min-w-0 flex-1 leading-tight">
              <span className="truncate font-mono text-xs font-medium text-foreground">{account(wallet.accountId)}</span>
              <span className="truncate text-[10px] text-muted-foreground">
                {balance === null ? (mode === 'plain' ? 'Connected' : network) : `${money(mode, balance)}${mode === 'plain' ? ' balance' : ''}`}
              </span>
            </div>
            <Button variant="ghost" size="icon" aria-label="Disconnect" className="size-7" onClick={() => void wallet.disconnect()}>
              <IconLogout className="size-3.5" />
            </Button>
          </div>
        )}
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
