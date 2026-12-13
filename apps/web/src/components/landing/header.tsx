'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { IconArrowUpRight, IconMenu2, IconX } from '@tabler/icons-react';

import { BrandLogo } from '@/components/brand-logo';
import { Button } from '@/components/ui/button';
import { NAV } from '@/lib/landing';
import { cn } from '@/lib/utils';

/** Sticky and transparent at the top; it gains a glass backdrop once the page scrolls. */
export function LandingHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300',
        scrolled || open
          ? 'border-b border-white/10 bg-[#070a14]/75 backdrop-blur-xl'
          : 'border-b border-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-6 lg:px-10">
        <Link href="/" aria-label="Marginal, home" className="text-white">
          <BrandLogo tagline={null} />
        </Link>
        <nav className="ml-6 hidden items-center gap-1 md:flex" aria-label="Sections">
          {NAV.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-2 text-sm text-white/65 transition-colors hover:text-white focus-visible:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Button asChild size="sm" className="hidden rounded-full px-4 sm:inline-flex">
            <Link href="/access">
              Enter the app <IconArrowUpRight className="size-4" />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-white md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <IconX className="size-5" /> : <IconMenu2 className="size-5" />}
          </Button>
        </div>
      </div>
      {open ? (
        <nav className="border-t border-white/10 px-6 pb-6 md:hidden" aria-label="Sections">
          {NAV.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block py-3 font-display text-lg text-white/80"
            >
              {link.label}
            </a>
          ))}
          <Button asChild className="mt-3 w-full rounded-full">
            <Link href="/access">Enter the app</Link>
          </Button>
        </nav>
      ) : null}
    </header>
  );
}
