"""Aanvraagpakket voor handmatige aanvragen.

De meeste netwerken hebben geen aanvraag-API. In plaats van een formulier-bot
maakt deze module per programma een kant-en-klare aanvraagtekst plus de plek
waar je hem plakt. Dylan doet de klik zelf.

Regel uit CLAUDE.md: geen em-dashes in content. De tekst hieronder bevat er
geen en `check_no_em_dash` bewaakt dat in de tests.
"""

from __future__ import annotations

import csv
import json
from pathlib import Path
from typing import Any, Iterable, Mapping, Optional

from .config import PACKAGE_DIR

DATA_DIR = PACKAGE_DIR / "data"

CATEGORY_ANGLE = {
    "ebike": "Our readers are actively comparing e-bikes and your models fit the segments they ask about most.",
    "accessory": "Readers who just chose an e-bike ask what else they need next: a helmet, a lock, a rack. Your products answer that question.",
    "retailer": "We link to retailers when a reader wants to buy from a store they already trust, with clear pricing and returns.",
    "insurance": "E-bikes are expensive and theft is a top worry for our readers, so insurance is a natural part of our buying guides.",
    "subnetwork": "We want to monetize outbound links to merchants that do not run their own program.",
}


def load_json(name: str) -> Any:
    return json.loads((DATA_DIR / name).read_text(encoding="utf-8"))


def pitch_text(profile: Mapping[str, Any], brand: str, category: str = "ebike", contact_email: str = "") -> str:
    visitors = profile.get("monthly_visitors")
    traffic = (
        f"We currently see about {visitors:,} visitors per month, mostly from the US."
        if isinstance(visitors, int) and visitors > 0
        else profile.get("traffic_note", "")
    )
    lines = [
        f"Hi {brand} team,",
        "",
        f"I run {profile['site_name']} ({profile['site_url']}), an independent e-bike comparison site for the {profile['market']}.",
        f"Audience: {profile['audience']}",
        CATEGORY_ANGLE.get(category, CATEGORY_ANGLE["ebike"]),
        "",
        "What we publish:",
        *[f"- {c}" for c in profile.get("content", [])],
        "",
        "How we would promote you:",
        *[f"- {m}" for m in profile.get("promotion_methods", [])],
        "",
        "What we do not do:",
        *[f"- {m}" for m in profile.get("not_used", [])],
        "",
        f"Traffic: {traffic}".strip(),
        profile.get("disclosure", ""),
        "",
        "Thanks for considering us.",
        profile.get("contact_name", ""),
    ]
    if contact_email:
        lines.append(contact_email)
    return "\n".join(lines).strip() + "\n"


def check_no_em_dash(text: str) -> bool:
    return "—" not in text and "–" not in text


def build_pack(
    rows: Iterable[Mapping[str, Any]],
    out_dir: Path,
    profile: Optional[Mapping[str, Any]] = None,
    contact_email: str = "",
    manual_hints: Optional[Mapping[str, str]] = None,
) -> tuple[Path, Path]:
    """rows: dicts met minimaal brand/name, network, category, advertiser_id, signup_url."""
    profile = profile or load_json("site_profile.json")
    manual_hints = manual_hints or {}
    out_dir.mkdir(parents=True, exist_ok=True)
    md_path = out_dir / "application_pack.md"
    csv_path = out_dir / "application_pack.csv"
    md: list[str] = [
        "# Aanvraagpakket",
        "",
        "Per programma: waar aanvragen en de tekst om te plakken. Pas de tekst aan als het merk iets specifieks vraagt.",
        "Vraag niet meer dan een handvol programma's per dag aan; begin bij de bovenste.",
        "",
    ]
    with csv_path.open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["priority", "brand", "network", "advertiser_id", "where_to_apply", "commission", "cookie_days", "evidence"])
        for r in rows:
            brand = r.get("brand") or r.get("name") or ""
            network = r.get("network", "")
            adv = str(r.get("advertiser_id") or "")
            hint = r.get("signup_url") or (manual_hints.get(network, "").format(id=adv or brand) if network in manual_hints else "")
            w.writerow([r.get("priority", ""), brand, network, adv, hint, r.get("commission", ""), r.get("cookie_days", ""), r.get("evidence", "")])
            text = pitch_text(profile, brand, r.get("category") or "ebike", contact_email)
            prio = f"P{r['priority']} " if r.get("priority") else ""
            md += [
                f"## {prio}{brand} ({network})",
                "",
                f"- Waar: {hint or 'zoek het merk in het netwerk-dashboard'}",
                f"- Commissie: {r.get('commission') or 'onbekend'}; cookie: {r.get('cookie_days') or 'onbekend'} dagen; bron: {r.get('evidence') or 'api'}",
            ]
            if r.get("notes"):
                md.append(f"- Let op: {r['notes']}")
            md += ["", "```text", text.rstrip(), "```", ""]
    md_path.write_text("\n".join(md), encoding="utf-8")
    return md_path, csv_path
