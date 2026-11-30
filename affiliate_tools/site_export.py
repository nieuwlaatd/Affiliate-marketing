"""Koppeling met de site (harkuhh/lib/ebike-data.ts), zonder de site te wijzigen.

De site tagt nu per merk met `appendParam(url, key, value)` of
`deepLink(base, destParam, url, idParam, id)` en placeholders `YOUR_..._ID`.
Bij de netwerkprogramma's klopt dat model niet (zie RESEARCH.md, paragraaf
'Bevindingen in ebike-data.ts'): Impact, Awin, Rakuten en CJ geven per
programma een eigen trackinglink terug. Daarom exporteren we:

1. `site_affiliate_map.json`: per merk de match-trefwoorden, het netwerk en
   per bestemmings-URL de exacte trackinglink (gemaakt via de officiële API).
2. Een voorstel (`proposed_tagging.ts.txt`) hoe ebike-data.ts die map kan
   lezen. Dat voorstel is NIET toegepast: eerst aan Dylan voorleggen.
"""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable, Mapping, Optional

from .config import PACKAGE_DIR

REPO_ROOT = PACKAGE_DIR.parent
BIKES_JSON = REPO_ROOT / "harkuhh" / "data" / "us-ebikes.json"


def load_bike_urls(path: Path = BIKES_JSON) -> list[dict[str, str]]:
    """Statische catalogus: [{brand, slug, url}]. Supabase bevat meer fietsen;
    gebruik daarvoor `load_bike_urls_supabase`."""
    if not path.exists():
        return []
    data = json.loads(path.read_text(encoding="utf-8"))
    bikes = data if isinstance(data, list) else data.get("bikes", [])
    return [
        {"brand": b.get("brand", ""), "slug": b.get("slug", ""), "url": b.get("affiliateUrl", "")}
        for b in bikes
        if b.get("affiliateUrl")
    ]


def load_bike_urls_supabase(env: Mapping[str, str], http: Any) -> list[dict[str, str]]:
    """Alleen-lezen via de publieke PostgREST-API met de anon key (zelfde als de site)."""
    base = env.get("NEXT_PUBLIC_SUPABASE_URL", "").rstrip("/")
    key = env.get("NEXT_PUBLIC_SUPABASE_ANON_KEY", "")
    if not base or not key:
        raise ValueError("NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY ontbreken")
    rows = http.get(
        f"{base}/rest/v1/ebikes",
        params={"select": "slug,brand,affiliate_url"},
        headers={"apikey": key, "Authorization": f"Bearer {key}"},
    ).json()
    return [{"brand": r.get("brand", ""), "slug": r.get("slug", ""), "url": r.get("affiliate_url", "")} for r in rows if r.get("affiliate_url")]


def match_brand(url: str, brand: str, seed: Iterable[Mapping[str, Any]]) -> Optional[Mapping[str, Any]]:
    """Zelfde logica als withAffiliateTag(): substring in `url + brand`."""
    haystack = f"{url} {brand}".lower()
    for entry in seed:
        if any(m and m in haystack for m in entry.get("match", [])):
            return entry
    return None


def build_map(
    joined: Iterable[Mapping[str, Any]],
    links: Iterable[Mapping[str, Any]],
    generated_at: Optional[str] = None,
) -> dict[str, Any]:
    """joined: seed/state-rijen met status joined (brand, key, network, advertiser_id, match).
    links: rijen uit state.links (advertiser_id, network, destination, tracking_url)."""
    by_prog: dict[tuple[str, str], dict[str, str]] = {}
    for l in links:
        by_prog.setdefault((l["network"], str(l["advertiser_id"])), {})[l["destination"]] = l["tracking_url"]
    entries = []
    for j in joined:
        if j.get("network") == "direct":
            continue  # directe codes staan al in ebike-data.ts
        key = (j.get("network", ""), str(j.get("advertiser_id", "")))
        entries.append(
            {
                "brand": j.get("brand", ""),
                "match": list(j.get("match", [])),
                "network": j.get("network", ""),
                "advertiser_id": str(j.get("advertiser_id", "")),
                "links": by_prog.get(key, {}),
            }
        )
    return {
        "generated_at": generated_at or datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
        "note": "Gegenereerd door affiliate_tools. Niet met de hand bewerken.",
        "entries": entries,
    }


PROPOSED_TS = """// VOORSTEL, niet toegepast. Bespreken met Dylan voordat ebike-data.ts wijzigt.
// Idee: netwerkprogramma's (Impact/Awin/Rakuten/AvantLink) krijgen hun link
// uit een gegenereerde map in plaats van appendParam met een placeholder-ID.
import affiliateMap from '@/data/site_affiliate_map.json';

type MapEntry = { brand: string; match: string[]; network: string; advertiser_id: string; links: Record<string, string> };

function networkLink(urlStr: string, brand?: string): string | null {
  const haystack = `${urlStr} ${brand || ''}`.toLowerCase();
  for (const e of (affiliateMap.entries as MapEntry[])) {
    if (e.match.some((m) => haystack.includes(m))) {
      return e.links[urlStr] ?? null; // alleen exacte, via API gemaakte links
    }
  }
  return null;
}

// In withAffiliateTag(): eerst `const n = networkLink(urlStr, brand); if (n) return n;`
// en daarna de bestaande directe ?ref=-tags.
"""


def write_outputs(site_map: Mapping[str, Any], out_dir: Path) -> tuple[Path, Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    map_path = out_dir / "site_affiliate_map.json"
    ts_path = out_dir / "proposed_tagging.ts.txt"
    map_path.write_text(json.dumps(site_map, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    ts_path.write_text(PROPOSED_TS, encoding="utf-8")
    return map_path, ts_path
