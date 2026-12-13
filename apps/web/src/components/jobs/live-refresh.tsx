'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/** How often a running check's page re-reads the chain. The server keeps a view for 15 s anyway. */
const EVERY_MS = 4000;

/**
 * Re-renders the page from the server every few seconds while `live` (`jobActions(...).live`: the
 * job is not in a terminal state), so a check moves from "Still checking" to its result without a
 * reload, and stops as soon as it has one.
 */
export function LiveRefresh({ live }: { live: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!live) return;
    const timer = setInterval(() => router.refresh(), EVERY_MS);
    return () => clearInterval(timer);
  }, [live, router]);
  return null;
}
