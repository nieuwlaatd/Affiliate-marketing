"use client";

import { trackAffiliateClick } from "@/lib/analytics";
import { currentChannel, newClickId } from "@/lib/channel";

interface AffiliateLinkProps {
  /** The bike's affiliate URL. Only used to decide whether there is a link at all: /go/ looks it up server-side. */
  href: string;
  brand: string;
  model: string;
  slug: string;
  price?: number;
  network?: string;
  /** bike.affiliateTagged: can this click earn a commission? */
  tagged?: boolean;
  /** Which button this is: "check_price" (primary) or "official_site". */
  cta: string;
  /** Where the click happened: "fitcheck_rank_1", "compare", "saved", "bike_page", ... */
  source?: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

/**
 * Outbound affiliate link. Goes through /go/[slug] (app/go/[slug]/route.ts),
 * which logs the click server-side and adds a subID for the network. On click
 * we add the visit channel and a click id to the URL, and send the same id to
 * PostHog, so a network sale, the server log and the PostHog event can be
 * matched. Without JS the plain /go/ link still works.
 */
export default function AffiliateLink({
  href,
  brand,
  model,
  slug,
  price,
  network,
  tagged,
  cta,
  source,
  className,
  style,
  children,
}: AffiliateLinkProps) {
  const base = href
    ? `/go/${encodeURIComponent(slug)}?${new URLSearchParams({ src: source ?? "other", cta })}`
    : href;

  function onClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (!href) return;
    const channel = currentChannel();
    const click_id = newClickId();
    e.currentTarget.href = `${base}&${new URLSearchParams({ ch: channel, cid: click_id })}`;
    trackAffiliateClick({ brand, model, slug, price, network, affiliateTagged: !!tagged, cta, source, channel, click_id });
  }

  return (
    <a
      href={base}
      target="_blank"
      rel="noopener noreferrer sponsored"
      onClick={onClick}
      onAuxClick={onClick}
      className={className}
      style={style}
    >
      {children}
    </a>
  );
}
