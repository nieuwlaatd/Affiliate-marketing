"use client";

import { trackDealerClick } from "@/lib/analytics";
import { currentChannel } from "@/lib/channel";

/**
 * Outbound link to a dealer locator or store site. Earns nothing, but for
 * dealer brands (Tern, Gazelle, Specialized, Trek) it is the buying route, so
 * it is measured as `dealer_link_clicked` (affiliate-funnel-audit.md 3.2).
 */
export default function DealerLink({
  href,
  brand,
  slug,
  source,
  className,
  children,
}: {
  href: string;
  brand?: string;
  slug?: string;
  source: string;
  className?: string;
  children: React.ReactNode;
}) {
  const track = () => trackDealerClick({ brand, slug, source, channel: currentChannel() });
  return (
    <a href={href} target="_blank" rel="noopener nofollow" onClick={track} onAuxClick={track} className={className}>
      {children}
    </a>
  );
}
