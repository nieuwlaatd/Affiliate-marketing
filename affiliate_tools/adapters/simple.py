"""Netwerken waar alleen een gedocumenteerd linkformaat bruikbaar is, of
waar de API deels geverifieerd is.

- PartnerStack: GET /v2/marketplace/programs is geverifieerd (Bearer api_key).
  https://docs.partnerstack.com/reference/get_v2-marketplace-programs.md
  Geen partner-endpoint voor aanvragen of links (die zitten aan vendor-kant).
  Let op: PartnerStack is vooral B2B/SaaS; weinig relevant voor e-bikes.
- AvantLink: custom link `https://www.avantlink.com/click.php?tt=cl&merchant_id=..&website_id=..&url=..`
  https://support.avantlink.com/hc/en-us/articles/360061140991-Anatomy-of-an-Affiliate-Tracking-Link
  https://support.avantlink.com/hc/en-us/articles/360007385511-Troubleshooting-Your-Affiliate-Link
  Lijst van merchants (AssociationFeed-module): parameters niet geverifieerd -> TODO.
- Sovrn Commerce: `https://redirect.viglink.com?key=<site key>&u=<url>`; aanvragen
  per merchant bestaat niet (Sovrn keurt de site/campagne goed).
- Amazon Associates: `tag=<associate tag>` op een amazon.com-URL. De Creators API
  (opvolger PA-API 5) vereist 10 kwalificerende verkopen in 30 dagen -> TODO.
- Directe merkprogramma's (GoAffPro, UpPromote, Refersion, TUNE, eigen portals):
  geen affiliate-API. Aanmelden via het portaal van het merk; de link is
  meestal `?ref=<code>` (zoals nu al in harkuhh/lib/ebike-data.ts).
"""

from __future__ import annotations

from typing import Any, Optional
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

from ..base import (
    JOINED,
    UNKNOWN,
    Capabilities,
    NetworkAdapter,
    NotSupported,
    Program,
    TodoNotVerified,
)
from ..http import HttpClient


def set_query_param(url: str, key: str, value: str) -> str:
    """Zelfde gedrag als appendParam() in ebike-data.ts: zet/overschrijf één param."""
    parts = urlparse(url)
    q = [(k, v) for k, v in parse_qsl(parts.query, keep_blank_values=True) if k != key]
    q.append((key, value))
    return urlunparse(parts._replace(query=urlencode(q)))


class PartnerStackAdapter(NetworkAdapter):
    name = "partnerstack"
    capabilities = Capabilities(list_joined=True, list_unjoined=True)
    signup_url = "https://dash.partnerstack.com/"
    manual_apply_hint = "PartnerStack dashboard > Marketplace > programma '{id}' > Apply"
    docs_url = "https://docs.partnerstack.com/docs/partner-api.md"
    BASE = "https://api.partnerstack.com/api"

    def __init__(self, creds: dict[str, str], http: Optional[HttpClient] = None):
        self.headers = {"Authorization": f"Bearer {creds['PARTNERSTACK_API_KEY']}", "Accept": "application/json"}
        self.http = http or HttpClient(min_interval=1.0)  # limiet niet gevonden: conservatief

    def _items(self, path: str, params: dict[str, Any]) -> list[dict]:
        out: list[dict] = []
        while True:
            data = self.http.get(f"{self.BASE}{path}", headers=self.headers, params=params).json()
            body = data.get("data", data) if isinstance(data, dict) else {"items": data}
            items = body.get("items", []) if isinstance(body, dict) else body
            out.extend(items)
            if not (isinstance(body, dict) and body.get("has_more")) or not items:
                return out
            params = {**params, "starting_after": items[-1].get("key") or items[-1].get("id")}

    def list_advertisers(self, relationship: str = JOINED, **filters: Any) -> list[Program]:
        if relationship == JOINED:
            rows = self._items("/v2/partnerships", {"limit": 250, **filters})
            return [
                Program(self.name, str(r.get("company", {}).get("key") or r.get("key", "")), r.get("company", {}).get("name") or r.get("name", ""), relationship=JOINED, raw=r)
                for r in rows
            ]
        rows = self._items("/v2/marketplace/programs", {"limit": 250, **filters})
        return [
            Program(
                self.name,
                str(r.get("key") or r.get("id", "")),
                r.get("name", ""),
                url=r.get("website", "") or "",
                category=r.get("category", "") or "",
                relationship=UNKNOWN,
                raw=r,
            )
            for r in rows
        ]


class AvantLinkAdapter(NetworkAdapter):
    name = "avantlink"
    capabilities = Capabilities(link_api=True)
    signup_url = "https://www.avantlink.com/affiliates/"
    manual_apply_hint = "AvantLink > Merchants > zoek merchant {id} > Apply"
    docs_url = "https://www.avantlink.com/api.php"

    def __init__(self, creds: dict[str, str], http: Optional[HttpClient] = None):
        self.website_id = creds["AVANTLINK_WEBSITE_ID"]

    def list_advertisers(self, relationship: str = JOINED, **filters: Any) -> list[Program]:
        raise TodoNotVerified(
            "avantlink: de AssociationFeed-module bestaat (api.php), maar de parameters zijn niet "
            "geverifieerd. Lees support.avantlink.com 'Publisher API' ingelogd en vul dit aan."
        )

    def make_link(self, advertiser_id: str, url: Optional[str] = None, subid: Optional[str] = None) -> str:
        params = {"tt": "cl", "merchant_id": advertiser_id, "website_id": self.website_id}
        if url:
            params["url"] = url
        if subid:
            params["ctc"] = subid
        return "https://www.avantlink.com/click.php?" + urlencode(params)


class SovrnAdapter(NetworkAdapter):
    name = "sovrn"
    capabilities = Capabilities(link_api=True)
    signup_url = "https://commerce.sovrn.com/"
    docs_url = "https://knowledge.sovrn.com/"

    def __init__(self, creds: dict[str, str], http: Optional[HttpClient] = None):
        self.key = creds["SOVRN_API_KEY"]

    def apply(self, advertiser_id: str, *, dry_run: bool = True):  # type: ignore[override]
        raise NotSupported("sovrn: geen aanvraag per merchant; Sovrn keurt de site/campagne als geheel goed")

    def make_link(self, advertiser_id: str = "", url: Optional[str] = None, subid: Optional[str] = None) -> str:
        if not url:
            raise ValueError("sovrn: url is verplicht")
        # subid bewust niet ondersteund: parameternaam niet geverifieerd.
        params = {"key": self.key, "u": url}
        return "https://redirect.viglink.com?" + urlencode(params)


class AmazonAdapter(NetworkAdapter):
    name = "amazon"
    capabilities = Capabilities(link_api=True)
    signup_url = "https://affiliate-program.amazon.com/"
    docs_url = "https://affiliate-program.amazon.com/creatorsapi/docs/en-us/introduction"

    def __init__(self, creds: dict[str, str], http: Optional[HttpClient] = None):
        self.tag = creds["AMAZON_ASSOCIATE_TAG"]

    def list_advertisers(self, relationship: str = JOINED, **filters: Any) -> list[Program]:
        raise TodoNotVerified(
            "amazon: productdata via de Creators API pas na 10 kwalificerende verkopen in 30 dagen; "
            "OAuth2-credentials aanmaken in Associates Central."
        )

    def apply(self, advertiser_id: str, *, dry_run: bool = True):  # type: ignore[override]
        raise NotSupported("amazon: één programma, geen aanvragen per merk")

    def make_link(self, advertiser_id: str = "", url: Optional[str] = None, subid: Optional[str] = None) -> str:
        if not url or "amazon." not in urlparse(url).netloc:
            raise ValueError("amazon: alleen amazon-URL's taggen")
        return set_query_param(url, "tag", self.tag)


class DirectAdapter(NetworkAdapter):
    """Directe merkprogramma's (GoAffPro/UpPromote/Refersion/TUNE/eigen portal).
    Geen API: aanmelden gebeurt in het portaal van het merk. make_link voegt
    de referral-parameter toe, net als appendParam() op de site."""

    name = "direct"
    capabilities = Capabilities(link_api=True)

    def __init__(self, creds: Optional[dict[str, str]] = None, http: Optional[HttpClient] = None, codes: Optional[dict[str, dict[str, str]]] = None):
        # codes: {brand_key: {"param": "ref", "code": "abc"}}
        self.codes = codes or {}

    def apply(self, advertiser_id: str, *, dry_run: bool = True):
        res = super().apply(advertiser_id, dry_run=dry_run)
        res.message = "direct merkprogramma: aanmelden via het affiliate-portaal van het merk (zie signup_url in programs_seed.json)"
        return res

    def make_link(self, advertiser_id: str, url: Optional[str] = None, subid: Optional[str] = None) -> str:
        entry = self.codes.get(advertiser_id)
        if not entry or not entry.get("code"):
            raise LookupError(f"direct: geen referral-code bekend voor {advertiser_id}")
        if not url:
            raise ValueError("direct: url is verplicht")
        return set_query_param(url, entry.get("param", "ref"), entry["code"])
