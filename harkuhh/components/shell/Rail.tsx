'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ThemeToggle from '@/components/ThemeToggle';
import Wordmark from './Wordmark';
import RideSummary from './RideSummary';
import RailSaved from './RailSaved';
import SaveToastHost from '@/components/SaveToast';
import { GUIDE_LINKS, PRIMARY_NAV } from './nav';

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(href + '/');
}

/** Desktop app shell: menu and "Your ride" always on the left. */
export default function Rail() {
  const pathname = usePathname() ?? '/';

  return (
    <aside
      aria-label="Main menu and your ride"
      className="hidden lg:flex sticky top-0 h-screen w-[284px] shrink-0 flex-col gap-7 overflow-y-auto bg-[var(--asphalt)] px-[18px] py-6 text-[var(--on-asphalt)]"
    >
      <Link href="/" aria-label="BestBikeForMe home" className="px-2 text-[var(--on-asphalt)]">
        <Wordmark size="lg" />
      </Link>

      <nav aria-label="Primary" className="flex flex-col gap-1">
        {PRIMARY_NAV.map((item) => {
          const active = isActive(pathname, item.href);
          // DESIGN.md 4A: de rail is chrome, geen geel. Huidige pagina = verhoogd vlak + vet; Fit Check = pill met rand.
          return (
            <div key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center rounded-full px-3.5 text-[15px] text-[var(--on-asphalt)] hover:bg-[var(--asphalt-hover)] ${
                  item.primary ? 'border-2 border-[var(--on-asphalt)] py-2 font-bold' : 'py-2.5'
                } ${active ? 'bg-[var(--asphalt-hover)] font-bold' : item.primary ? '' : 'font-medium'}`}
              >
                {item.label}
              </Link>
              {item.href === '/blog' && (
                <div className="flex flex-col pl-6">
                  {GUIDE_LINKS.map((g) => (
                    <Link
                      key={g.href}
                      href={g.href}
                      className="py-1.5 text-sm text-[var(--on-asphalt-muted)] hover:text-[var(--on-asphalt)]"
                    >
                      {g.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Page-specific filters (Browse) are portalled in here, so menu and filters stay on the left. */}
      <div id="rail-slot" className="empty:hidden" />

      <RideSummary />

      {/* Saved en alerts blijven in beeld, ook als de Browse-filters de rail laten scrollen. */}
      <div className="sticky bottom-0 -mx-[18px] -mb-6 mt-auto flex flex-col gap-4 bg-[var(--asphalt)] px-[18px] pb-6 pt-3">
        <RailSaved />
        <div className="flex items-center justify-between gap-2 px-1 text-sm text-[var(--on-asphalt-muted)]">
        <div className="flex gap-4">
          <Link href="/about" className="hover:text-[var(--on-asphalt)]">About</Link>
          <Link href="/affiliate-disclosure" className="hover:text-[var(--on-asphalt)]">Disclosure</Link>
        </div>
        <ThemeToggle />
        </div>
      </div>
      {/* Eén save-toast voor de hele site (portal naar <body>), dus ook op de telefoon. */}
      <SaveToastHost />
    </aside>
  );
}
