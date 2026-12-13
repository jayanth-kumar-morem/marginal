import type { Metadata } from 'next';

import { AccessForm } from '@/components/auth/access-form';
import { AuthShell } from '@/components/auth/auth-shell';
import { accessSettings, safeNext } from '@/lib/access';

export const metadata: Metadata = { title: 'Enter', robots: { index: false } };

/** The access page (E20.3): one code, then on to wherever the visitor was going. */
export default async function AccessPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const settings = accessSettings(process.env);
  return (
    <AuthShell>
      <AccessForm
        next={safeNext(next)}
        closed={settings.mode === 'closed' ? "Access isn't set up on this site yet. Please try again later." : null}
      />
    </AuthShell>
  );
}
