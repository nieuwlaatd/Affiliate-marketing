import type { CheckStatus } from '@/lib/fit';

const LABEL: Record<CheckStatus, string> = { ok: 'Checked', warn: 'Worth knowing', unknown: 'Not verified yet' };

export default function CheckIcon({ status, size = 20 }: { status: CheckStatus; size?: number }) {
  if (status === 'ok') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="var(--highway)" strokeWidth="3" role="img" aria-label={LABEL.ok} className="mt-px flex-none">
        <path d="M5 12l4 4L19 7" />
      </svg>
    );
  }
  if (status === 'warn') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="var(--heads-up)" strokeWidth="2.5" role="img" aria-label={LABEL.warn} className="mt-px flex-none">
        <path d="M12 3l9 17H3z" />
        <path d="M12 10v4M12 17v.5" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="var(--gravel)" strokeWidth="2.5" role="img" aria-label={LABEL.unknown} className="mt-px flex-none">
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6M12 17v.5" />
    </svg>
  );
}
