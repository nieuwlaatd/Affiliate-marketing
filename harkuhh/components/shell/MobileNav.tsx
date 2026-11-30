'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRide } from '@/lib/ride-context';
import { budgetOf, formatHeight, useOf } from '@/lib/ride';
import ThemeToggle from '@/components/ThemeToggle';
import Wordmark from './Wordmark';
import RideSummary from './RideSummary';
import RailSaved from './RailSaved';
import { PRIMARY_NAV } from './nav';

/** Phone and tablet: the left rail becomes a top bar, a ride strip and a menu panel. */
export default function MobileNav() {
  const [open, setOpen] = useState(false);
  const { ride, ready } = useRide();
  const close = () => setOpen(false);

  const chips = [
    budgetOf(ride.budget)?.label,
    useOf(ride.use)?.label,
    ride.heightIn && ride.weightLb ? `${formatHeight(ride.heightIn)} · ${ride.weightLb} lb` : undefined,
    ride.state,
  ].filter(Boolean) as string[];

  return (
    <header className="sticky top-0 z-50 bg-[var(--asphalt)] text-[var(--on-asphalt)] lg:hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <Link href="/" aria-label="BestBikeForMe home" onClick={close}>
          <Wordmark />
        </Link>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="grid h-11 w-11 place-items-center rounded-full bg-[var(--asphalt-raised)]"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {ready && chips.length > 0 && !open && (
        <Link href="/fit-check/results" className="flex gap-2 overflow-x-auto px-4 pb-3 [scrollbar-width:none] [&amp;::-webkit-scrollbar]:hidden" aria-label="Your ride: see your bikes">
          {chips.map((c, i) => (
            <span
              key={c}
              className={
                i === 0
                  ? 'flex-none rounded-full bg-[var(--signal)] px-3 py-2 text-[13px] font-semibold text-[var(--asphalt)]'
                  : 'flex-none rounded-full bg-[var(--asphalt-raised)] px-3 py-2 text-[13px] font-semibold'
              }
            >
              {c}
            </span>
          ))}
        </Link>
      )}

      {open && (
        <div id="mobile-menu" className="flex max-h-[calc(100vh-68px)] flex-col gap-6 overflow-y-auto px-4 pb-6">
          <nav aria-label="Primary" className="flex flex-col gap-1">
            {PRIMARY_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={close}
                className={
                  item.primary
                    ? 'rounded-full bg-[var(--signal)] px-4 py-3 font-bold text-[var(--asphalt)]'
                    : 'rounded-full px-4 py-3 font-medium hover:bg-[var(--asphalt-hover)]'
                }
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <RideSummary onNavigate={close} />
          <RailSaved onNavigate={close} />
          <div className="flex items-center justify-between text-sm text-[var(--on-asphalt-muted)]">
            <div className="flex gap-4">
              <Link href="/about" onClick={close}>About</Link>
              <Link href="/affiliate-disclosure" onClick={close}>Disclosure</Link>
            </div>
            <ThemeToggle />
          </div>
        </div>
      )}
    </header>
  );
}
