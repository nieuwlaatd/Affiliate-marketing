'use client';

import Link from 'next/link';
import { useSaved } from '@/lib/saved';
import { Icon } from '@/components/Icon';
import RollingNumber from '@/components/RollingNumber';

/** Bottom of the left rail: saved bikes and price-drop alerts, always in view. */
export default function RailSaved({ onNavigate }: { onNavigate?: () => void }) {
  const { ready, items, alertsEmail } = useSaved();
  const rowClass =
    'flex items-center justify-between gap-2 rounded-[12px] bg-[var(--asphalt-raised)] px-3 py-2.5 text-sm text-[var(--on-asphalt)] hover:bg-[var(--asphalt-hover)]';

  return (
    <div className="flex flex-col gap-2">
      <Link href="/saved" onClick={onNavigate} className={rowClass}>
        <span className="flex items-center gap-2">
          <Icon name="bookmark" size={16} fill={items.length ? 'currentColor' : 'none'} />
          Saved bikes
        </span>
        <span className="rounded-full bg-[var(--asphalt-hover)] px-2.5 py-0.5 text-[13px] font-bold">{ready ? <RollingNumber value={items.length} /> : ''}</span>
      </Link>
      <Link href="/saved#alerts" onClick={onNavigate} className={rowClass}>
        <span className="flex items-center gap-2">
          <Icon name="bell" size={16} />
          Price-drop alerts
        </span>
        <span className={alertsEmail ? 'font-bold text-[var(--on-asphalt)]' : 'text-[var(--on-asphalt-muted)]'}>{ready ? (alertsEmail ? 'On' : 'Off') : ''}</span>
      </Link>
    </div>
  );
}
