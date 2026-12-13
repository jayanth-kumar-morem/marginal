'use client';

import { IconPlugConnectedX } from '@tabler/icons-react';

import { Technical, useViewMode } from '@/components/view-mode';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

/**
 * What a page shows when a view did not answer. Technical mode names the contract's own code and
 * the endpoint, because the commonest cause is an RPC that is not running or is rate limiting us.
 */
export function LoadErrorView({ code, rpcUrl }: { code: string; rpcUrl: string }) {
  const { mode } = useViewMode();
  return (
    <Card className="border-brand-primary/30">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <IconPlugConnectedX className="size-4 text-brand-primary" />
          {mode === 'technical' ? 'The chain did not answer' : 'We couldn’t load this just now'}
        </CardTitle>
        <CardDescription>
          {mode === 'technical'
            ? 'Nothing on this page is cached, so there is nothing to show without a view call.'
            : 'Everything here is read live from the public NEAR network, which is busy. Please try again in a minute.'}
        </CardDescription>
      </CardHeader>
      <Technical>
        <CardContent className="space-y-1 font-mono text-xs text-muted-foreground">
          <p>rpc: {rpcUrl}</p>
          <p>error: {code}</p>
        </CardContent>
      </Technical>
    </Card>
  );
}
