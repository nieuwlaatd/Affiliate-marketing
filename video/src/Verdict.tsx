import React from 'react';
import { C, FONT_BODY, FONT_DISPLAY } from './brand';

/**
 * Het inspectielabel: het vaste beeldmerk van elke video. Dezelfde drie oordelen
 * als de markeringen op de site (components/fitcheck/CheckIcon), zodat een kijker
 * die op de Fit Check landt hetzelfde oordeel herkent.
 */
export type VerdictId = 'checked' | 'worth-knowing' | 'not-verified';

export const VERDICTS: Record<VerdictId, { label: string; color: string }> = {
  checked: { label: 'Checked', color: C.green },
  'worth-knowing': { label: 'Worth knowing', color: C.orange },
  'not-verified': { label: 'Not verified', color: C.muted },
};

export const VerdictIcon: React.FC<{ id: VerdictId; size: number; color?: string; ink?: string }> = ({ id, size, color, ink = C.white }) => {
  const fill = color ?? VERDICTS[id].color;
  if (id === 'worth-knowing') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48">
        <path d="M24 4 L45 42 H3 Z" fill={fill} stroke={fill} strokeWidth={4} strokeLinejoin="round" />
        <line x1={24} y1={18} x2={24} y2={30} stroke={ink} strokeWidth={5} strokeLinecap="round" />
        <circle cx={24} cy={36.5} r={3} fill={ink} />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      <circle cx={24} cy={24} r={22} fill={fill} />
      {id === 'checked' ? (
        <path d="M13 25 L21 33 L36 16" fill="none" stroke={ink} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <text x={24} y={34} textAnchor="middle" fontSize={30} fontWeight={800} fill={ink} fontFamily={FONT_BODY}>?</text>
      )}
    </svg>
  );
};

/** Het label zelf: een hangend inspectielabel met gat en touwtje. */
export const VerdictTag: React.FC<{ id: VerdictId; line: string }> = ({ id, line }) => {
  const v = VERDICTS[id];
  return (
    <div style={{ position: 'relative', width: 640 }}>
      {/* touwtje */}
      <svg width={120} height={90} style={{ position: 'absolute', left: -78, top: -46 }} viewBox="0 0 120 90">
        <path d="M4 4 Q50 20 96 70" fill="none" stroke={C.asphalt} strokeWidth={5} strokeLinecap="round" />
      </svg>
      <div style={{ background: v.color, borderRadius: 26, padding: '34px 40px 34px 84px', border: `6px solid ${C.asphalt}`, boxShadow: `10px 10px 0 ${C.asphalt}` }}>
        {/* gat */}
        <div style={{ position: 'absolute', left: 30, top: 40, width: 30, height: 30, borderRadius: 15, background: C.paper, border: `5px solid ${C.asphalt}` }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <VerdictIcon id={id} size={76} color={C.white} ink={v.color} />
          <div>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 28, letterSpacing: '0.1em', color: C.white, opacity: 0.9 }}>OUR VERDICT</div>
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 70, color: C.white, textTransform: 'uppercase', lineHeight: 1 }}>{v.label}</div>
          </div>
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 32, color: C.white, marginTop: 18, lineHeight: 1.3 }}>{line}</div>
      </div>
    </div>
  );
};
