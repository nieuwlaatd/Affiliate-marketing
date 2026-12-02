import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT_BODY, FONT_DISPLAY } from './brand';
import { VERDICTS, VerdictIcon, VerdictTag, type VerdictId } from './Verdict';

/**
 * Franchise "Claimed vs. Checked", stijl "The Inspection": geen personage, het
 * bewijs is de hoofdrol en Dylans stem is de gids. 1080x1920, 30 fps.
 *
 * Scenes: hook (de claim met de kleine lettertjes), data (de weg: claim versus
 * wat eigenaren halen, plus het inspectielabel), reward (vuistregel), CTA.
 * Scenelengtes staan in `seconds`, zodat ze op de ingesproken voice-over passen.
 *
 * Elke video vult deze props met een EIGEN bevinding met bron. Geen inwisselbare
 * massaproductie (YouTube-beleid).
 */
// type i.p.v. interface: Remotion eist props die op Record<string, unknown> passen.
export type ClaimVsCheckedProps = {
  /** true = demo met verzonnen getallen: toont een DEMO-banner. */
  sample: boolean;
  topic: string;
  hook: string;
  hookSub: string;
  claimLabel: string;
  claimValue: number;
  claimSource: string;
  /** De kleine lettertjes onder de claim, bijvoorbeeld de testcondities. */
  claimFinePrint: string;
  checkedLabel: string;
  checkedValue: number;
  checkedSource: string;
  unit: string;
  verdict: VerdictId;
  verdictLine: string;
  reward: string;
  cta: string;
  url: string;
  /** Bestand in public/, bijvoorbeeld "voiceover/range-dyu-c9.mp3". Leeg = geen audio. */
  voiceover: string;
  seconds: { hook: number; data: number; reward: number; cta: number };
};

export const FPS = 30;

export function totalFrames(p: ClaimVsCheckedProps): number {
  const s = p.seconds;
  return Math.round((s.hook + s.data + s.reward + s.cta) * FPS);
}

const ease = Easing.bezier(0.33, 0, 0.2, 1);
const kf = (frame: number, input: number[], output: number[]) =>
  interpolate(frame, input, output, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });

/** Fade in/out van een scene: 12 frames in, 12 frames uit. */
const sceneOpacity = (f: number, start: number, end: number) =>
  Math.min(kf(f, [start, start + 12], [0, 1]), kf(f, [end - 12, end], [1, 0]));

export const ClaimVsChecked: React.FC<ClaimVsCheckedProps> = (p) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = p.seconds;
  const A = 0;
  const B = Math.round(s.hook * FPS);
  const Cs = B + Math.round(s.data * FPS);
  const D = Cs + Math.round(s.reward * FPS);
  const end = D + Math.round(s.cta * FPS);
  const lenB = Cs - B;

  const ratio = Math.max(0, Math.min(1, p.checkedValue / p.claimValue));
  const short = Math.max(0, p.claimValue - p.checkedValue);

  const display: React.CSSProperties = { fontFamily: FONT_DISPLAY, fontWeight: 800, textTransform: 'uppercase', lineHeight: 0.95, letterSpacing: '-0.01em' };
  const body: React.CSSProperties = { fontFamily: FONT_BODY };

  // Scene A: markeerstift over de claim, daarna een cirkel om de kleine lettertjes.
  const marker = kf(f, [A + 20, A + 45], [0, 100]);
  const finePrintRing = kf(f, [B - 40, B - 25], [0, 1]);

  // Scene B: de rit over de weg.
  const roadX = 80;
  const roadW = 920;
  const drive = kf(f, [B + 20, B + Math.round(lenB * 0.45)], [0, ratio]);
  const driveCount = Math.round(drive * p.claimValue);
  const ghost = kf(f, [B + Math.round(lenB * 0.45), B + Math.round(lenB * 0.55)], [0, 1]);
  const tagFrame = B + Math.round(lenB * 0.6);
  const tagIn = spring({ frame: f - tagFrame, fps, config: { damping: 12, stiffness: 160 } });
  const verdict = VERDICTS[p.verdict];

  return (
    <AbsoluteFill style={{ backgroundColor: C.paper }}>
      {p.voiceover ? <Audio src={staticFile(p.voiceover)} /> : null}

      {/* merkbalk met wegmarkering */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 110, background: C.asphalt, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 56px' }}>
        <span style={{ ...display, color: C.signal, fontSize: 46 }}>BestBikeForMe</span>
        <span style={{ ...body, color: C.paper, fontSize: 30, fontWeight: 700, letterSpacing: '0.08em' }}>CLAIMED vs. CHECKED</span>
      </div>
      <div style={{ position: 'absolute', top: 110, left: 0, right: 0, height: 14, background: `repeating-linear-gradient(90deg, ${C.signal} 0 28px, ${C.asphalt} 28px 52px)` }} />

      {/* Scene A: de claim en de kleine lettertjes */}
      <div style={{ position: 'absolute', left: 80, right: 80, top: 380, opacity: sceneOpacity(f, A - 12, B) }}>
        <div style={{ ...display, fontSize: 118, color: C.asphalt }}>{p.hook}</div>
        <div style={{ ...body, fontSize: 50, color: C.muted, marginTop: 30, fontWeight: 700 }}>{p.hookSub}</div>

        <div style={{ marginTop: 90, background: C.white, border: `5px solid ${C.asphalt}`, borderRadius: 24, padding: '48px 48px 56px' }}>
          <div style={{ ...body, fontSize: 30, fontWeight: 700, letterSpacing: '0.1em', color: C.muted }}>SPEC SHEET</div>
          {/* Markeerstift als achtergrond van de tekst zelf: loopt mee, ook als een tekst toch breekt. */}
          <div style={{ marginTop: 18 }}>
            <span
              style={{
                ...display,
                fontSize: 68,
                color: C.asphalt,
                whiteSpace: 'nowrap',
                backgroundImage: `linear-gradient(${C.signal}, ${C.signal})`,
                backgroundRepeat: 'no-repeat',
                backgroundSize: `${marker}% 55%`,
                backgroundPosition: '0 90%',
                padding: '0 6px',
              }}
            >
              {p.topic}: up to {p.claimValue} {p.unit}*
            </span>
          </div>
          <div style={{ position: 'relative', marginTop: 40, display: 'inline-block' }}>
            <div style={{ position: 'absolute', inset: '-16px -22px', border: `6px solid ${C.orange}`, borderRadius: 40, opacity: finePrintRing, transform: `scale(${0.9 + finePrintRing * 0.1}) rotate(-1.5deg)` }} />
            <span style={{ ...body, position: 'relative', fontSize: 38, color: C.asphalt, lineHeight: 1.35 }}>*{p.claimFinePrint}</span>
          </div>
        </div>
      </div>

      {/* Scene B: de weg */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 230, opacity: sceneOpacity(f, B, Cs) }}>
        <div style={{ ...display, fontSize: 104, color: C.asphalt, padding: '0 80px' }}>{p.topic}</div>
        <div style={{ ...body, fontSize: 38, color: C.muted, padding: '0 80px', marginTop: 14, fontWeight: 700 }}>On one full charge</div>

        {/* claim: boven de weg, aan het eind */}
        <div style={{ position: 'absolute', top: 300, right: 80, textAlign: 'right' }}>
          <div style={{ ...body, fontSize: 32, fontWeight: 700, letterSpacing: '0.08em', color: C.muted }}>{p.claimLabel}</div>
          <div style={{ ...display, fontSize: 96, color: C.asphalt }}>{p.claimValue} {p.unit}</div>
        </div>

        {/* de weg */}
        <div style={{ position: 'absolute', top: 470, left: roadX, width: roadW, height: 120, background: C.asphalt, borderRadius: 14 }}>
          <div style={{ position: 'absolute', left: 20, right: 20, top: 57, height: 6, background: `repeating-linear-gradient(90deg, ${C.signal} 0 34px, transparent 34px 62px)` }} />
          {/* gereden stuk */}
          <div style={{ position: 'absolute', left: 0, top: 44, height: 32, width: roadW * drive, background: C.green, borderRadius: 16 }} />
          {/* ontbrekend stuk */}
          <div style={{ position: 'absolute', left: roadW * ratio, top: 44, height: 32, width: roadW * (1 - ratio), border: `4px dashed ${C.orange}`, borderRadius: 16, opacity: ghost, boxSizing: 'border-box' }} />
          {/* finishvlag van de claim */}
          <div style={{ position: 'absolute', right: -6, top: -40, width: 12, height: 200, background: C.asphalt, borderRadius: 6 }} />
        </div>

        {/* eigenaren: onder de weg, waar de rit stopt */}
        <div style={{ position: 'absolute', top: 620, left: Math.min(Math.max(roadX + roadW * drive - 170, 80), 1000 - 340), width: 340, textAlign: 'center' }}>
          <div style={{ ...body, fontSize: 32, fontWeight: 700, letterSpacing: '0.08em', color: C.green }}>{p.checkedLabel}</div>
          <div style={{ ...display, fontSize: 96, color: C.asphalt }}>{driveCount} {p.unit}</div>
        </div>

        <div style={{ position: 'absolute', top: 810, left: 80, right: 80, opacity: ghost }}>
          <div style={{ ...body, fontSize: 40, fontWeight: 700, color: C.asphalt }}>
            {short} {p.unit} short: owners get {Math.round(ratio * 100)}% of the claim.
          </div>
          <div style={{ ...body, fontSize: 28, color: C.muted, marginTop: 18, lineHeight: 1.4 }}>
            Claim: {p.claimSource}
            <br />
            Owners: {p.checkedSource}
          </div>
        </div>

        {/* het inspectielabel */}
        <div style={{ position: 'absolute', top: 1100, left: 200, opacity: f >= tagFrame ? 1 : 0, transform: `scale(${1.6 - 0.6 * tagIn}) rotate(${-4 * tagIn}deg)`, transformOrigin: 'center' }}>
          <VerdictTag id={p.verdict} line={p.verdictLine} />
        </div>
      </div>

      {/* Scene C: vuistregel */}
      <div style={{ position: 'absolute', left: 80, right: 80, top: 560, opacity: sceneOpacity(f, Cs, D) }}>
        <div style={{ background: C.asphalt, borderRadius: 32, padding: '64px 56px' }}>
          <div style={{ ...body, color: C.signal, fontSize: 34, fontWeight: 700, letterSpacing: '0.08em', marginBottom: 28 }}>RULE OF THUMB</div>
          <div style={{ ...display, color: C.paper, fontSize: 92 }}>{p.reward}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 56 }}>
          <VerdictIcon id={p.verdict} size={64} />
          <span style={{ ...body, fontSize: 40, fontWeight: 700, color: verdict.color }}>{verdict.label}</span>
        </div>
      </div>

      {/* Scene D: CTA, met dezelfde drie markeringen als op de site */}
      <div style={{ position: 'absolute', left: 80, right: 80, top: 330, opacity: sceneOpacity(f, D, end + 12) }}>
        <div style={{ background: C.signal, border: `8px solid ${C.asphalt}`, borderRadius: 32, padding: '64px 56px', transform: `translateY(${kf(f, [D, D + 20], [40, 0])}px)` }}>
          {/* Niet-brekend koppelteken: "3-bike" mag niet over twee regels breken. */}
          <div style={{ ...display, color: C.asphalt, fontSize: 100 }}>{p.cta.replace(/-/g, '‑')}</div>
          <div style={{ ...body, color: C.asphalt, fontSize: 46, fontWeight: 700, marginTop: 40 }}>{p.url}</div>
        </div>
        <div style={{ ...body, fontSize: 38, color: C.asphalt, marginTop: 64, fontWeight: 700 }}>The same checks, for your body and your budget:</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, marginTop: 34 }}>
          {(['checked', 'worth-knowing', 'not-verified'] as VerdictId[]).map((id, i) => (
            <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 22, opacity: kf(f, [D + 25 + i * 8, D + 40 + i * 8], [0, 1]) }}>
              <VerdictIcon id={id} size={58} />
              <span style={{ ...body, fontSize: 40, color: C.asphalt }}>{VERDICTS[id].label}</span>
            </div>
          ))}
        </div>
      </div>

      {p.sample && (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 96, background: C.orange, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ ...body, color: C.white, fontSize: 34, fontWeight: 700, letterSpacing: '0.06em' }}>DEMO: PLACEHOLDER NUMBERS, NOT REAL DATA</span>
        </div>
      )}
    </AbsoluteFill>
  );
};
