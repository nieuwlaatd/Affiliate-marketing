'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRide } from '@/lib/ride-context';
import { budgetOf, formatHeight, useOf } from '@/lib/ride';
import ThemeToggle from '@/components/ThemeToggle';
import Wordmark from './Wordmark';
import RideSummary from './RideSummary';
import RailSaved from './RailSaved';
import { PRIMARY_NAV } from './nav';
import { Icon } from '@/components/Icon';

/** Phone and tablet: the left rail becomes a top bar, a ride strip and a menu panel. */
export default function MobileNav() {
  const [open, setOpen] = useState(false);
  const { ride, ready } = useRide();
  const close = () => setOpen(false);

  // Esc sluit de bovenste laag.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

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
          className="press grid h-11 w-11 place-items-center rounded-full bg-[var(--asphalt-raised)]"
        >
          <span className="icon-swap" data-on={open || undefined}>
            <Icon name="menu" className="swap-off" />
            <Icon name="close" className="swap-on" />
          </span>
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

      <div id="mobile-menu" className="expander" data-open={open || undefined} inert={!open}>
        <div>
        <div className="flex max-h-[calc(100vh-68px)] flex-col gap-6 overflow-y-auto px-4 pb-6">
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
        </div>
      </div>
    </header>
  );
}
