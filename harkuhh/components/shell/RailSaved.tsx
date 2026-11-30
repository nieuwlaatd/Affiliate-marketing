'use client';

import Link from 'next/link';
import { useSaved } from '@/lib/saved';

/** Bottom of the left rail: saved bikes and price-drop alerts, always in view. */
export default function RailSaved({ onNavigate }: { onNavigate?: () => void }) {
  const { ready, items, alertsEmail } = useSaved();
  const rowClass =
    'flex items-center justify-between gap-2 rounded-[12px] bg-[var(--asphalt-raised)] px-3 py-2.5 text-sm text-[var(--on-asphalt)] hover:bg-[var(--asphalt-hover)]';

  return (
    <div className="flex flex-col gap-2">
      <Link href="/saved" onClick={onNavigate} className={rowClass}>
        <span className="flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill={items.length ? 'var(--signal)' : 'none'} stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
          </svg>
          Saved bikes
        </span>
        <span className="rounded-full bg-[var(--asphalt-hover)] px-2.5 py-0.5 text-[13px] font-bold">{ready ? items.length : ''}</span>
      </Link>
      <Link href="/saved#alerts" onClick={onNavigate} className={rowClass}>
        <span className="flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
          Price-drop alerts
        </span>
        <span className={alertsEmail ? 'font-bold text-[var(--signal)]' : 'text-[var(--on-asphalt-muted)]'}>{ready ? (alertsEmail ? 'On' : 'Off') : ''}</span>
      </Link>
    </div>
  );
}
