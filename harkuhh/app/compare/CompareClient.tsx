'use client';

import { useState, useMemo, useEffect, useRef, type ReactNode } from 'react';
import { formatHeight, isComplete, type StateRule } from '@/lib/ride';
import { useRide } from '@/lib/ride-context';
import { computeChecks, matchBikes, type Check } from '@/lib/fit';
import CheckIcon from '@/components/fitcheck/CheckIcon';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useShortlist } from '@/lib/shortlist-context';
import { useSaved, toSavedBike } from '@/lib/saved';
import { EBike } from '@/lib/types';
import AffiliateLink from '@/components/AffiliateLink';
import SaveButton from '@/components/SaveButton';
import UndoToast from '@/components/UndoToast';
import { Icon } from '@/components/Icon';
import { haptic } from '@/lib/haptics';
import { trackBikeAddedToComparison } from '@/lib/analytics';

const MAX = 3;
/** Ontbrekende waarde: geen em-dash (CLAUDE.md), gewoon zeggen wat er is. */
const NA = 'Not listed';

const motorLabels: Record<string, string> = { 'mid-drive': 'Mid-drive', 'front-hub': 'Front hub', 'rear-hub': 'Rear hub' };
const frameLabels: Record<string, string> = { 'step-through': 'Step-through', 'step-over': 'Step-over', 'sport': 'Sport' };
const usageLabels: Record<string, string> = { 'commuting': 'Commuting', 'recreation': 'Recreation', 'sport': 'Sport', 'cargo': 'Cargo', 'off-road': 'Off-road' };
const gearLabels: Record<string, string> = { 'derailleur': 'Derailleur', 'internal-hub': 'Internal hub', 'cvt': 'CVT', 'single-speed': 'Single speed' };
const suspensionLabels: Record<string, string> = { 'none': 'None', 'front': 'Front only', 'full': 'Full suspension' };
const classLabels: Record<string, string> = { 'class-1': 'Class 1', 'class-2': 'Class 2', 'class-3': 'Class 3' };

const bikeHref = (b: EBike) => `/bikes/${b.brand.toLowerCase().replace(/\s+/g, '-')}/${b.slug}`;
const usd = (n: number) => `$${n.toLocaleString('en-US')}`;
const num = (n: number | undefined, unit: string) => (n ? `${n}${unit}` : NA);

/* ── Tabelmodel ──────────────────────────────────────────────────────────
 * Elke rij heeft per fiets een tekst (`values`, ook gebruikt voor "alleen
 * verschillen") en optioneel eigen inhoud (`cells`). `best` = index van de
 * beste waarde, alleen bij 2+ fietsen en alleen als niet alles gelijk is. */
interface Row {
  label: string;
  values: string[];
  cells?: ReactNode[];
  best?: number;
}
interface Section {
  title: string;
  rows: Row[];
  note?: ReactNode;
}

function bestOf(bikes: EBike[], get: (b: EBike) => number | undefined, higher = true): number | undefined {
  if (bikes.length < 2) return undefined;
  const vals = bikes.map((b) => get(b) || 0);
  if (vals.every((v) => v === vals[0]) || vals.some((v) => v === 0)) return undefined;
  const target = higher ? Math.max(...vals) : Math.min(...vals);
  // Gedeelde eerste plek: niemand markeren, dat zegt niets.
  return vals.filter((v) => v === target).length === 1 ? vals.indexOf(target) : undefined;
}

const allSame = (r: Row) => r.values.every((v) => v === r.values[0]);

/** Kolommen: telefoon = label boven de waarden, vanaf sm = vaste labelkolom. */
const gridCls = 'grid grid-cols-[repeat(var(--n),minmax(0,1fr))] gap-x-2 sm:grid-cols-[minmax(120px,180px)_repeat(var(--n),minmax(0,1fr))] sm:gap-x-4';

function TableRow({ row, cols }: { row: Row; cols: number }) {
  return (
    <div className={`${gridCls} gap-y-1 border-b border-[var(--border)] py-2.5 last:border-0`}>
      <div className="col-span-full text-[13px] font-semibold text-[var(--muted)] sm:col-span-1 sm:text-sm">{row.label}</div>
      {row.values.map((v, i) => (
        <div key={i} className="min-w-0 break-words text-sm font-medium text-[var(--foreground)]">
          {row.best === i ? (
            // Beste waarde: asfaltrand (groen is voor checks, geel voor de CTA)
            <span className="inline-block rounded-full border-2 border-[var(--foreground)] px-2 py-0.5 font-bold">{row.cells?.[i] ?? v}</span>
          ) : (
            row.cells?.[i] ?? v
          )}
        </div>
      ))}
      {Array.from({ length: cols - row.values.length }, (_, i) => <div key={`e${i}`} aria-hidden />)}
    </div>
  );
}

function SectionBlock({ section, cols, onlyDiff }: { section: Section; cols: number; onlyDiff: boolean }) {
  const rows = onlyDiff ? section.rows.filter((r) => !allSame(r)) : section.rows;
  if (rows.length === 0) return null;
  return (
    <section className="mt-6 first:mt-2">
      {section.title && <h2 className="mb-1 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">{section.title}</h2>}
      {section.note}
      {rows.map((r) => <TableRow key={r.label} row={r} cols={cols} />)}
    </section>
  );
}

/** Een fiets om met één tik toe te voegen (option card, DESIGN.md 7). */
function QuickPick({ bike, tag, onAdd }: { bike: EBike; tag?: string; onAdd: (e: React.MouseEvent) => void }) {
  return (
    <button
      type="button"
      onClick={onAdd}
      aria-label={`Add ${bike.brand} ${bike.model} to compare`}
      className="option flex min-h-[72px] w-full items-center gap-3 rounded-[14px] border-2 border-[var(--asphalt)] bg-[var(--card-bg)] p-3 text-left"
    >
      <span className="relative h-12 w-14 flex-none overflow-hidden rounded-lg bg-[var(--surface)]">
        {bike.images?.[0] && <Image src={bike.images[0]} alt="" fill className="object-contain p-1" sizes="56px" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">{tag ? `${tag} · ${bike.brand}` : bike.brand}</span>
        <span className="line-clamp-2 text-sm font-bold leading-tight text-[var(--foreground)]">{bike.model}</span>
        <span className="block text-[13px] font-semibold text-[var(--muted)]">{usd(bike.price)}</span>
      </span>
      <span className="grid h-8 w-8 flex-none place-items-center rounded-full border-2 border-[var(--asphalt)]">
        <Icon name="plus" size={16} />
      </span>
    </button>
  );
}

/** Hoogte van de vaste mobiele header (MobileNav), zodat onze vaste fietskop eronder blijft. */
function useStickyTop() {
  const [top, setTop] = useState(0);
  useEffect(() => {
    const el = document.querySelector<HTMLElement>('header.sticky');
    if (!el) return;
    const update = () => setTop(el.offsetHeight);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return top;
}

export default function CompareClient({ initialBikes, states }: { initialBikes: EBike[]; states: StateRule[] }) {
  const { ride, ready } = useRide();
  const rideState = ready && ride.state ? states.find((s) => s.abbr === ride.state) : undefined;
  const rideDone = ready && isComplete(ride);
  const { shortlist, isReady, addToShortlist, removeFromShortlist, restoreShortlist } = useShortlist();
  const saved = useSaved();
  const searchParams = useSearchParams();
  const stickyTop = useStickyTop();
  const [searchQuery, setSearchQuery] = useState('');
  const initialized = useRef(false);
  const [onlyDiff, setOnlyDiff] = useState(false);
  const [scoresOpen, setScoresOpen] = useState(false);
  const [undo, setUndo] = useState<{ id: number; list: typeof shortlist; name: string } | null>(null);

  const bySlug = useMemo(() => new Map(initialBikes.map((b) => [b.slug, b])), [initialBikes]);

  // De vergelijking IS de shortlist (zelfde lijst als de zwevende balk op Browse).
  // Een link met ?bikes=a,b (gedeeld, of "Compare these" op /saved) toont precies
  // die fietsen en vervangt de shortlist; zonder ?bikes= geldt de shortlist.
  useEffect(() => {
    if (initialized.current || !isReady) return;
    initialized.current = true;
    const fromUrl = [...new Set((searchParams.get('bikes') ?? '').split(',').filter((s) => bySlug.has(s)))].slice(0, MAX);
    if (fromUrl.length > 0 && fromUrl.join(',') !== shortlist.map((s) => s.slug).join(',')) {
      restoreShortlist(fromUrl.map((s) => bySlug.get(s)!).map((b) => ({ slug: b.slug, brand: b.brand, model: b.model, image: b.images?.[0] })));
    }
  }, [shortlist, searchParams, bySlug, isReady, restoreShortlist]);

  // Adresbalk volgt de keuze, zodat je de vergelijking kunt delen.
  useEffect(() => {
    if (!isReady || !initialized.current) return;
    const slugs = shortlist.map((s) => s.slug).join(',');
    const next = slugs ? `/compare?bikes=${slugs}` : '/compare';
    if (window.location.pathname + window.location.search !== next) window.history.replaceState(null, '', next);
  }, [shortlist, isReady]);

  const selectedBikes = useMemo(
    () => shortlist.map((s) => bySlug.get(s.slug)).filter(Boolean).slice(0, MAX) as EBike[],
    [shortlist, bySlug],
  );
  const selected = useMemo(() => new Set(selectedBikes.map((b) => b.slug)), [selectedBikes]);
  const n = selectedBikes.length;
  const cols = Math.max(n, 2);
  const room = isReady && n < MAX;

  // Snel starten: eerst je opgeslagen fietsen, dan je Fit Check-top 3, en alleen als
  // geen van beide iets oplevert de best scorende fietsen uit de catalogus.
  const quick = useMemo(() => {
    const seen = new Set(selected);
    const take = (bikes: (EBike | undefined)[]) =>
      bikes.filter((b): b is EBike => !!b && !seen.has(b.slug) && (seen.add(b.slug), true));
    const savedBikes = saved.ready ? take(saved.items.map((i) => bySlug.get(i.slug))).slice(0, 6) : [];
    const fit = rideDone ? matchBikes(initialBikes, ride, states).matches.map((m) => m.bike) : [];
    const fitRank = new Map(fit.map((b, i) => [b.slug, i + 1]));
    const fitBikes = take(fit);
    const popular = savedBikes.length === 0 && fitBikes.length === 0
      ? take([...initialBikes].filter((b) => b.available !== false).sort((a, b) => b.scoreOverall - a.scoreOverall)).slice(0, 6)
      : [];
    return { savedBikes, fitBikes, fitRank, popular };
  }, [selected, saved.ready, saved.items, bySlug, rideDone, initialBikes, ride, states]);

  const searchResults = useMemo(() => {
    if (!searchQuery) return [];
    const q = searchQuery.toLowerCase();
    return initialBikes.filter((b) => !selected.has(b.slug) && `${b.brand} ${b.model}`.toLowerCase().includes(q)).slice(0, 8);
  }, [searchQuery, selected, initialBikes]);

  const addBike = (bike: EBike, e?: React.MouseEvent) => {
    if (n >= MAX || selected.has(bike.slug)) return;
    haptic('tap', e);
    addToShortlist({ slug: bike.slug, brand: bike.brand, model: bike.model, image: bike.images?.[0] });
    trackBikeAddedToComparison({ brand: bike.brand, model: bike.model, slug: bike.slug });
    setSearchQuery('');
  };

  const removeBike = (bike: EBike, e: React.MouseEvent) => {
    haptic('tap', e);
    setUndo((u) => ({ id: (u?.id ?? 0) + 1, list: shortlist, name: `${bike.brand} ${bike.model}` }));
    removeFromShortlist(bike.slug);
  };

  // ── Rijen: checks voor jouw rit, dan echte specs, scores als laatste (dichtgeklapt) ──
  const sections = useMemo<Section[]>(() => {
    const b = selectedBikes;
    if (b.length === 0) return [];
    const perBike: Check[][] = b.map((x) => computeChecks(x, ready ? ride : {}, rideState));
    const checks: Row[] = perBike[0].map((c0, row) => ({
      label: c0.label,
      values: perBike.map((c) => `${c[row].status}:${c[row].value}`),
      cells: perBike.map((c) => (
        <span key={c[row].key} className="flex items-start gap-1.5">
          <span className="mt-0.5 flex-none"><CheckIcon status={c[row].status} size={16} /></span>
          <span>{c[row].value}</span>
        </span>
      )),
    }));
    const height = (x: EBike) =>
      x.minRiderHeight && x.maxRiderHeight ? `${formatHeight(x.minRiderHeight)} to ${formatHeight(x.maxRiderHeight)}` : NA;

    return [
      {
        title: 'Checks for your ride',
        rows: checks,
        note: !rideDone && (
          <p className="mb-1 text-[13px] text-[var(--muted)]">
            These get personal once you answer the{' '}
            <Link href="/fit-check" className="link-signal font-semibold">Fit Check</Link> (your height, weight and state).
          </p>
        ),
      },
      {
        title: 'Range and battery',
        rows: [
          { label: 'Real-world range', values: b.map((x) => num(x.rangePractical, ' mi')), best: bestOf(b, (x) => x.rangePractical) },
          { label: 'Claimed range', values: b.map((x) => num(x.rangeManufacturer, ' mi')) },
          { label: 'Battery', values: b.map((x) => num(x.batteryCapacity, ' Ah')), best: bestOf(b, (x) => x.batteryCapacity) },
          { label: 'Charge time', values: b.map((x) => num(x.chargeTime, ' hrs')), best: bestOf(b, (x) => x.chargeTime, false) },
          { label: 'Removable battery', values: b.map((x) => (x.batteryRemovable ? 'Yes' : 'No')) },
        ],
      },
      {
        title: 'Carrying and fit',
        rows: [
          { label: 'Max payload', values: b.map((x) => num(x.maxWeight, ' lb')), best: bestOf(b, (x) => x.maxWeight) },
          { label: 'Bike weight', values: b.map((x) => num(x.weight, ' lb')), best: bestOf(b, (x) => x.weight, false) },
          { label: 'Rider height', values: b.map(height) },
          { label: 'Frame', values: b.map((x) => frameLabels[x.frameType] || x.frameType || NA) },
          { label: 'Frame material', values: b.map((x) => x.frameMaterial || NA) },
          { label: 'Wheel size', values: b.map((x) => num(x.wheelSize, '″')) },
        ],
      },
      {
        title: 'Motor and speed',
        rows: [
          { label: 'Motor', values: b.map((x) => motorLabels[x.motorType] || x.motorType || NA) },
          ...(b.some((x) => x.motorBrand) ? [{ label: 'Motor brand', values: b.map((x) => x.motorBrand || NA) }] : []),
          { label: 'Torque', values: b.map((x) => num(x.torque, ' Nm')), best: bestOf(b, (x) => x.torque) },
          { label: 'Top speed', values: b.map((x) => num(x.maxSpeedMph, ' mph')) },
          { label: 'Bike class', values: b.map((x) => (x.bikeClass ? classLabels[x.bikeClass] || x.bikeClass : NA)) },
          { label: 'Throttle', values: b.map((x) => (x.hasThrottle ? 'Yes' : 'No')) },
          { label: 'Assist levels', values: b.map((x) => (x.supportLevels ? `${x.supportLevels}` : NA)) },
        ],
      },
      {
        title: 'Gears, comfort and warranty',
        rows: [
          { label: 'Gears', values: b.map((x) => (x.gearCount ? `${x.gearCount}-speed ${gearLabels[x.gearType]?.toLowerCase() ?? ''}`.trim() : gearLabels[x.gearType] || NA)) },
          { label: 'Gear brand', values: b.map((x) => x.gearBrand || NA) },
          { label: 'Suspension', values: b.map((x) => (x.hasSuspension ? suspensionLabels[x.hasSuspension] || x.hasSuspension : NA)) },
          ...(b.some((x) => x.warrantyYears)
            ? [{ label: 'Warranty', values: b.map((x) => (x.warrantyYears ? `${x.warrantyYears} yr${x.warrantyYears > 1 ? 's' : ''}` : NA)), best: bestOf(b, (x) => x.warrantyYears) }]
            : []),
          {
            label: 'Good for',
            values: b.map((x) => [...x.suitableFor].sort().join(',')),
            cells: b.map((x) => (
              <span key={x.slug} className="flex flex-wrap gap-1">
                {x.suitableFor.map((use) => (
                  <span key={use} className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-xs font-semibold">{usageLabels[use] || use}</span>
                ))}
              </span>
            )),
          },
        ],
      },
    ];
  }, [selectedBikes, ready, ride, rideState, rideDone]);

  const scores = useMemo<Section>(() => {
    const b = selectedBikes;
    const s = (label: string, get: (x: EBike) => number): Row => ({ label, values: b.map((x) => `${get(x)}/10`), best: bestOf(b, get) });
    return {
      title: 'Our spec-sheet scores',
      rows: [
        s('Overall', (x) => x.scoreOverall),
        s('Value', (x) => x.scoreValue),
        s('Range', (x) => x.scoreRange),
        s('Power', (x) => x.scorePower),
        s('Comfort', (x) => x.scoreComfort),
        s('Build quality', (x) => x.scoreBuildQuality),
        s('Versatility', (x) => x.scoreVersatility),
      ],
    };
  }, [selectedBikes]);

  const hiddenCount = n >= 2 ? [...sections, ...(scoresOpen ? [scores] : [])].flatMap((s) => s.rows).filter(allSame).length : 0;
  const showDiff = onlyDiff && n >= 2;
  const hasQuick = quick.savedBikes.length + quick.fitBikes.length + quick.popular.length > 0;

  const toast = undo && (
    <UndoToast
      key={undo.id}
      id={undo.id}
      message={`Removed ${undo.name} from compare.`}
      onUndo={() => restoreShortlist(undo.list)}
      onDone={() => setUndo(null)}
    />
  );

  return (
    <div className="min-h-screen w-full bg-[var(--background)]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">Up to 3 bikes, side by side</span>
        <h1 className="font-display mb-3 mt-2 text-[clamp(44px,6vw,80px)] text-[var(--foreground)]">Compare e-bikes</h1>
        <p className="mb-8 max-w-[640px] text-[17px] leading-relaxed">
          Add the bikes you are deciding between. The checks for your ride come first, then the specs from each brand. Commission never changes what you see here.
        </p>

        {/* ── Toevoegen: je opgeslagen fietsen, je Fit Check-top 3, dan zoeken ── */}
        {room && (
          <div className={`mb-8 rounded-[18px] bg-[var(--card-bg)] p-4 sm:p-6 ${n === 0 ? '' : 'border-2 border-dashed border-[var(--border)]'}`}>
            <p className="text-lg font-bold">
              {n === 0 ? 'Pick a bike to start' : n === 1 ? 'Add one more to compare' : 'Room for one more'}
            </p>
            <p className="mb-4 text-[15px] text-[var(--muted)]">
              {n === 0 && hasQuick && (quick.savedBikes.length || quick.fitBikes.length)
                ? 'One tap adds a bike. Bikes you add from Browse land here too.'
                : n === 0
                  ? 'Start with one of these, or search by name. Bikes you add from Browse land here too.'
                  : 'One tap adds it to the table, or search by name.'}
            </p>

            {quick.savedBikes.length > 0 && (
              <div className="mb-4">
                <h2 className="mb-2 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">Your saved bikes</h2>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {quick.savedBikes.map((b) => <QuickPick key={b.slug} bike={b} tag="Saved" onAdd={(e) => addBike(b, e)} />)}
                </div>
              </div>
            )}
            {quick.fitBikes.length > 0 && (
              <div className="mb-4">
                <h2 className="mb-2 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">Your Fit Check top 3</h2>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {quick.fitBikes.map((b) => <QuickPick key={b.slug} bike={b} tag={`Fit Check #${quick.fitRank.get(b.slug)}`} onAdd={(e) => addBike(b, e)} />)}
                </div>
              </div>
            )}
            {quick.popular.length > 0 && (
              <div className="mb-4">
                <h2 className="mb-2 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">A few to start with</h2>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {quick.popular.map((b) => <QuickPick key={b.slug} bike={b} onAdd={(e) => addBike(b, e)} />)}
                </div>
              </div>
            )}

            <div className="relative max-w-md">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"><Icon name="search" size={18} /></span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by brand or model"
                aria-label="Search an e-bike to add"
                className="min-h-12 w-full rounded-[10px] border-2 border-[var(--border)] bg-[var(--card-bg)] pl-11 pr-4 text-base text-[var(--foreground)] focus:border-[var(--asphalt)]"
              />
              {searchResults.length > 0 && (
                <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-[12px] border-2 border-[var(--asphalt)] bg-[var(--card-bg)] shadow-[var(--lift-shadow)]">
                  {searchResults.map((bike) => (
                    <button
                      key={bike.slug}
                      type="button"
                      onClick={(e) => addBike(bike, e)}
                      className="flex min-h-12 w-full items-center gap-3 border-b border-[var(--border)] px-4 py-2.5 text-left last:border-0 hover:bg-[var(--surface)]"
                    >
                      {bike.images?.[0] && (
                        <span className="relative h-10 w-10 flex-none">
                          <Image src={bike.images[0]} alt="" fill className="object-contain" sizes="40px" />
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="font-semibold text-[var(--foreground)]">{bike.brand}</span>{' '}
                        <span className="text-[var(--muted)]">{bike.model}</span>
                        <span className="ml-2 text-sm text-[var(--muted)]">{usd(bike.price)}</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
              {searchQuery && searchResults.length === 0 && (
                <p className="mt-2 text-sm text-[var(--muted)]" role="status">No bike matches &ldquo;{searchQuery}&rdquo;.</p>
              )}
            </div>

            {n === 0 && !rideDone && (
              // Lege staat: één zin + één actie, de enige gele knop in beeld (DESIGN.md 7)
              <div className="mt-6 flex flex-col gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[15px]">Not sure which bikes to compare? The Fit Check picks 3 that fit you in about a minute.</p>
                <Link
                  href="/fit-check"
                  className="cta-primary inline-flex min-h-12 flex-none items-center justify-center gap-2 rounded-full bg-[var(--cta)] px-6 font-bold text-[var(--cta-ink)]"
                >
                  Find my e-bike <Icon name="arrow-right" size={18} />
                </Link>
              </div>
            )}
          </div>
        )}

        {/* ── Tabel (geen overflow op de kaart: anders werkt sticky niet) ── */}
        {n >= 1 && (
          <div className="rounded-[18px] border-2 border-[var(--asphalt)] bg-[var(--card-bg)] px-3 pb-4 sm:px-6 sm:pb-6" style={{ ['--n' as string]: cols }}>
            {/* Vaste kop: altijd zien welke kolom welke fiets is */}
            <div
              className="sticky z-20 -mx-3 rounded-t-[16px] border-b-2 border-[var(--asphalt)] bg-[var(--card-bg)] px-3 py-3 sm:-mx-6 sm:px-6"
              style={{ top: stickyTop }}
            >
              <div className={gridCls}>
                <div className="hidden items-end text-[13px] font-semibold text-[var(--muted)] sm:flex">
                  {n} of {MAX} bikes
                </div>
                {selectedBikes.map((bike) => (
                  <div key={bike.slug} className="relative min-w-0 pr-7">
                    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
                      <span className="relative h-10 w-12 flex-none overflow-hidden rounded-lg bg-[var(--surface)] sm:h-14 sm:w-16">
                        {bike.images?.[0] && <Image src={bike.images[0]} alt="" fill className="object-contain p-1" sizes="64px" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">{bike.brand}</span>
                        <Link href={bikeHref(bike)} className="line-clamp-2 text-[13px] font-bold leading-tight text-[var(--foreground)] hover:underline sm:text-base">
                          {bike.model}
                        </Link>
                        <span className="block text-[13px] font-semibold sm:text-sm">{usd(bike.price)}</span>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => removeBike(bike, e)}
                      aria-label={`Remove ${bike.brand} ${bike.model} from compare`}
                      className="press tap-target absolute right-0 top-0 grid h-7 w-7 place-items-center rounded-full border-2 border-[var(--asphalt)] bg-[var(--card-bg)] hover:bg-[var(--asphalt)] hover:text-[var(--on-asphalt)]"
                    >
                      <Icon name="close" size={12} strokeWidth={3} />
                    </button>
                  </div>
                ))}
                {n === 1 && (
                  <div className="grid min-h-14 place-items-center rounded-[12px] border-2 border-dashed border-[var(--border)] px-2 text-center text-[13px] font-semibold text-[var(--muted)]">
                    Add a second bike above
                  </div>
                )}
              </div>
            </div>

            {/* Acties per fiets, bovenaan: Check price (niveau 2, er is geen #1) en Save */}
            <div className={`${gridCls} gap-y-2 border-b border-[var(--border)] py-3`}>
              <div className="hidden sm:block" />
              {selectedBikes.map((bike) => (
                <div key={bike.slug} className="flex min-w-0 flex-col gap-2">
                  <AffiliateLink href={bike.affiliateUrl} brand={bike.brand} model={bike.model} slug={bike.slug} price={bike.price} network={bike.affiliateNetwork} tagged={bike.affiliateTagged} cta="check_price" source="compare" className="press inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border-2 border-[var(--foreground)] bg-[var(--foreground)] px-2 text-center text-[13px] font-bold leading-tight text-[var(--background)] sm:min-h-12 sm:px-4 sm:text-sm">
                    Check price <Icon name="external" size={16} className="hidden sm:block" />
                  </AffiliateLink>
                  <SaveButton bike={toSavedBike(bike)} source="compare" className="min-h-11! w-full justify-center gap-1.5! px-2! text-[13px]! sm:min-h-12! sm:px-4! sm:text-sm!" />
                  <Link href={bikeHref(bike)} className="link-signal self-center text-[13px] font-semibold sm:text-sm">Bike details</Link>
                </div>
              ))}
              {n === 1 && <div aria-hidden />}
            </div>

            {/* Alleen verschillen */}
            {n >= 2 && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
                <button
                  type="button"
                  aria-pressed={onlyDiff}
                  onClick={(e) => { haptic('tap', e); setOnlyDiff((v) => !v); }}
                  className={`press inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-[var(--asphalt)] px-4 text-sm font-semibold ${
                    onlyDiff ? 'bg-[var(--asphalt)] text-[var(--on-asphalt)]' : 'bg-[var(--card-bg)] text-[var(--foreground)] hover:bg-[var(--surface)]'
                  }`}
                >
                  <span className="icon-swap" data-on={onlyDiff || undefined}>
                    <Icon name="filter" size={16} className="swap-off" />
                    <Icon name="check" size={16} className="swap-on" />
                  </span>
                  Show only differences
                </button>
                <span className="text-[13px] text-[var(--muted)]" aria-live="polite">
                  {hiddenCount === 0
                    ? 'Every row differs.'
                    : onlyDiff
                      ? `Hiding ${hiddenCount} ${hiddenCount === 1 ? 'row' : 'rows'} where all bikes are the same.`
                      : `${hiddenCount} ${hiddenCount === 1 ? 'row is' : 'rows are'} the same for all bikes.`}
                </span>
              </div>
            )}

            {sections.map((s) => <SectionBlock key={s.title} section={s} cols={cols} onlyDiff={showDiff} />)}

            {/* Scores: van ons, uit de specs, niet uit een rittest. Daarom laatst en dicht. */}
            <div className="mt-6 border-t border-[var(--border)] pt-4">
              <button
                type="button"
                aria-expanded={scoresOpen}
                aria-controls="compare-scores"
                onClick={() => setScoresOpen((o) => !o)}
                className="press inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-[var(--asphalt)] bg-[var(--card-bg)] px-4 text-sm font-semibold hover:bg-[var(--surface)]"
              >
                {scoresOpen ? 'Hide' : 'Show'} our spec-sheet scores
                <Icon name="chevron-down" size={16} className="chevron" />
              </button>
              <div id="compare-scores" className="expander" data-open={scoresOpen || undefined} inert={!scoresOpen}>
                <div>
                  <p className="mt-3 max-w-[560px] text-[13px] text-[var(--muted)]">
                    Our 1 to 10 reading of each brand&rsquo;s published specs. We do not ride-test bikes, so treat these as a summary, not a verdict.{' '}
                    <Link href="/how-we-check" className="link-signal font-semibold">How we check</Link>
                  </p>
                  <SectionBlock section={{ ...scores, title: '' }} cols={cols} onlyDiff={showDiff} />
                </div>
              </div>
            </div>

            {/* Onderaan nog eens prijs, voor wie de hele tabel heeft gelezen */}
            <div className={`${gridCls} mt-4 border-t-2 border-[var(--asphalt)] pt-4`}>
              <div className="hidden items-center text-sm font-semibold text-[var(--muted)] sm:flex">Ready to look?</div>
              {selectedBikes.map((bike) => (
                <AffiliateLink key={bike.slug} href={bike.affiliateUrl} brand={bike.brand} model={bike.model} slug={bike.slug} price={bike.price} network={bike.affiliateNetwork} tagged={bike.affiliateTagged} cta="check_price" source="compare_bottom" className="press inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-full border-2 border-[var(--foreground)] bg-[var(--foreground)] px-2 text-center text-[13px] font-bold leading-tight text-[var(--background)] sm:min-h-12 sm:px-4 sm:text-sm">
                  Check price <Icon name="external" size={16} className="hidden sm:block" />
                </AffiliateLink>
              ))}
              {n === 1 && <div aria-hidden />}
            </div>
          </div>
        )}
      </div>
      {toast}
    </div>
  );
}
