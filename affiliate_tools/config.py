"""Credentials uit `.env` (nooit committen; zie .env.example)."""

from __future__ import annotations

import os
from pathlib import Path
from typing import Mapping, Optional

from .base import NotConfigured

PACKAGE_DIR = Path(__file__).resolve().parent
DEFAULT_ENV = PACKAGE_DIR / ".env"

# Per netwerk: welke variabelen verplicht zijn.
REQUIRED: dict[str, tuple[str, ...]] = {
    "impact": ("IMPACT_ACCOUNT_SID", "IMPACT_AUTH_TOKEN"),
    "awin": ("AWIN_PUBLISHER_ID", "AWIN_API_TOKEN"),
    "cj": ("CJ_PERSONAL_ACCESS_TOKEN", "CJ_REQUESTOR_CID", "CJ_WEBSITE_ID"),
    "rakuten": ("RAKUTEN_CLIENT_ID", "RAKUTEN_CLIENT_SECRET", "RAKUTEN_ACCOUNT_ID"),
    "avantlink": ("AVANTLINK_WEBSITE_ID",),
    "partnerstack": ("PARTNERSTACK_API_KEY",),
    "flexoffers": ("FLEXOFFERS_API_KEY",),
    "sovrn": ("SOVRN_API_KEY",),
    "amazon": ("AMAZON_ASSOCIATE_TAG",),
}


def parse_env_file(path: Path) -> dict[str, str]:
    """Minimale .env-parser (KEY=VALUE, # commentaar, optionele quotes)."""
    values: dict[str, str] = {}
    if not path.exists():
        return values
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        if line.startswith("export "):
            line = line[len("export "):]
        key, _, value = line.partition("=")
        value = value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
            value = value[1:-1]
        values[key.strip()] = value
    return values


def load_env(path: Optional[Path] = None, environ: Optional[Mapping[str, str]] = None) -> dict[str, str]:
    """Combineer .env met echte omgevingsvariabelen (die laatste winnen)."""
    merged = parse_env_file(path or DEFAULT_ENV)
    merged.update({k: v for k, v in (environ if environ is not None else os.environ).items() if v})
    return merged


def creds_for(network: str, env: Mapping[str, str]) -> dict[str, str]:
    required = REQUIRED.get(network, ())
    missing = [k for k in required if not env.get(k)]
    if missing:
        raise NotConfigured(f"{network}: ontbrekende variabelen in .env: {', '.join(missing)}")
    prefix = network.upper() + "_"
    return {k: v for k, v in env.items() if k.startswith(prefix)}


def configured_networks(env: Mapping[str, str]) -> list[str]:
    out = []
    for net, keys in REQUIRED.items():
        if all(env.get(k) for k in keys):
            out.append(net)
    return out
