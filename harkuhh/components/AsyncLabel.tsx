import { Icon } from '@/components/Icon';

/**
 * Label of an async button: the idle label and the busy label share one grid
 * cell, so the button never changes width. Pass `busy` from useDelayedPending,
 * so the spinner only shows after 300 ms and stays at least 500 ms.
 */
export default function AsyncLabel({ busy, busyText, children }: { busy: boolean; busyText: string; children: React.ReactNode }) {
  return (
    <span className="async-label" data-busy={busy || undefined}>
      <span className="al-idle">{children}</span>
      <span className="al-busy" aria-hidden={!busy}>
        <Icon name="loader" size={18} className="spin" />
        {busyText}
      </span>
    </span>
  );
}
