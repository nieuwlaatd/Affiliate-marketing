import type { CheckStatus } from '@/lib/fit';
import { Icon } from '@/components/Icon';

const LABEL: Record<CheckStatus, string> = { ok: 'Checked', warn: 'Worth knowing', unknown: 'Not verified yet' };
const NAME = { ok: 'check', warn: 'warn', unknown: 'unknown' } as const;
const COLOR: Record<CheckStatus, string> = { ok: 'var(--highway)', warn: 'var(--heads-up)', unknown: 'var(--gravel)' };

/** Groen = gecontroleerd, oranje = aandachtspunt, grijs = nog niet geverifieerd. Alleen deze betekenissen. */
export default function CheckIcon({ status, size = 20 }: { status: CheckStatus; size?: number }) {
  return <Icon name={NAME[status]} size={size} title={LABEL[status]} style={{ color: COLOR[status] }} className="mt-px flex-none" />;
}
