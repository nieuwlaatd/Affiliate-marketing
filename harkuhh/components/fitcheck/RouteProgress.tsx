const STOPS = ['Budget', 'Ride', 'You', 'Your 3 bikes'];

/**
 * The Fit Check as a road trip: an asphalt road with a yellow center line that
 * grows as you answer, and a bike that rides to the next stop.
 * `step` 0..3 (3 = finish).
 */
export default function RouteProgress({ step }: { step: number }) {
  const pct = [0, 33.3, 66.6, 100][Math.min(Math.max(step, 0), 3)];
  return (
    <div className="rounded-[18px] bg-[var(--surface)] px-5 pb-4 pt-5 sm:px-7">
      <div className="relative mx-3 h-10" aria-hidden="true">
        <div className="absolute inset-x-0 top-[30px] border-t-4 border-dashed border-[var(--foreground)] opacity-25" />
        <div className="road route-done absolute left-0 top-[26px] h-3 rounded-md" style={{ width: `${pct}%` }} />
        <div className="route-bike absolute top-0" style={{ left: `calc(${pct}% - 22px)` }}>
          <svg width="44" height="30" viewBox="0 0 36 24" fill="none">
            <circle cx="8" cy="15" r="6" stroke="var(--asphalt)" strokeWidth="2.5" fill="var(--signal)" />
            <circle cx="28" cy="15" r="6" stroke="var(--asphalt)" strokeWidth="2.5" fill="var(--signal)" />
            <path d="M8 15 L15 6 H24 L28 15 M15 6 L19 15 H8" stroke="var(--asphalt)" strokeWidth="2.5" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <ol aria-label="Fit Check progress" className="mt-2.5 grid grid-cols-4 gap-2 text-sm font-semibold">
        {STOPS.map((label, i) => {
          const done = i < step;
          const active = i === step;
          return (
            <li
              key={label}
              aria-current={active ? 'step' : undefined}
              className={`flex items-center gap-2 ${i === 3 ? 'justify-end' : i > 0 ? 'justify-center' : ''}`}
            >
              <span
                className={`grid h-7 w-7 flex-none place-items-center rounded-full text-[13px] ${
                  done
                    ? 'bg-[var(--asphalt)] text-[var(--signal)]'
                    : active
                      ? 'border-2 border-[var(--asphalt)] bg-[var(--signal)] text-[var(--asphalt)]'
                      : 'border-2 border-[var(--foreground)]'
                }`}
              >
                {i + 1}
              </span>
              <span className="hidden sm:inline">{label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
