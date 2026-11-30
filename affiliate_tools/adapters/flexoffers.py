"""FlexOffers publisher API: het enige netwerk in dit onderzoek met een
publieke aankondiging van een aanvraag-endpoint.

Wat publiek gedocumenteerd is (FlexOffers 'new features', 2021-2022):
- https://www.flexoffers.com/new-features/api-endpoints-update/
  GET https://api.flexoffers.com/advertisers?ApplicationStatus=..&ProgamStatus=..&Page=..&pageSize=..
  GET https://api.flexoffers.com/deeplink?AdvertiserId=..&URL=..&fobs=..
- https://www.flexoffers.com/new-features/new-apply-to-advertiser-api-endpoint
  /advertisers/advertiserTerms (eerst voorwaarden ophalen), dan
  /advertisers/applyAdvertiser met advertiser-ID en true/false voor akkoord.
  FlexOffers schrijft er zelf bij dat geautomatiseerde aanvragen "usually break".

TODO (docs achter publisher-login, niet geverifieerd):
- naam van de auth-header voor de API-key  -> FLEXOFFERS_AUTH_HEADER in .env
- HTTP-methode + parameternamen van applyAdvertiser/advertiserTerms
  -> FLEXOFFERS_APPLY_METHOD, FLEXOFFERS_APPLY_ID_PARAM, FLEXOFFERS_APPLY_TERMS_PARAM
Zolang die niet gezet zijn, weigert de adapter te draaien. Zo verzinnen we niets.

Voorwaarden: sectie 11.1 van de FlexOffers T&C zegt dat publishers zelf per
programma kiezen en aanvragen. Daarom: elke aanvraag één voor één bevestigen,
met een dagelijks maximum (zie CLI).
"""

from __future__ import annotations

from typing import Any, Optional

from ..base import (
    JOINED,
    NOT_JOINED,
    PENDING,
    UNKNOWN,
    ApplyResult,
    Capabilities,
    NetworkAdapter,
    Program,
    TodoNotVerified,
)
from ..http import HttpClient

BASE = "https://api.flexoffers.com"


class FlexOffersAdapter(NetworkAdapter):
    name = "flexoffers"
    capabilities = Capabilities(list_joined=True, list_unjoined=True, apply_api=True, link_api=True)
    signup_url = "https://publisherpro.flexoffers.com/"
    manual_apply_hint = "FlexOffers PublisherPro > Advertisers > zoek ID {id} > Apply"
    docs_url = "https://www.flexoffers.com/new-features/api-endpoints-update/"

    def __init__(self, creds: dict[str, str], http: Optional[HttpClient] = None):
        self.creds = creds
        self.http = http or HttpClient(min_interval=2.0)  # geen limiet gepubliceerd: conservatief

    def _headers(self) -> dict[str, str]:
        header = self.creds.get("FLEXOFFERS_AUTH_HEADER")
        if not header:
            raise TodoNotVerified(
                "flexoffers: zet FLEXOFFERS_AUTH_HEADER in .env (naam van de API-key header, "
                "staat in de API-docs in PublisherPro na inloggen)."
            )
        return {header: self.creds["FLEXOFFERS_API_KEY"], "Accept": "application/json"}

    def list_advertisers(self, relationship: str = JOINED, **filters: Any) -> list[Program]:
        params: dict[str, Any] = {"Page": 1, "pageSize": 50, **filters}
        if relationship == JOINED:
            params.setdefault("ApplicationStatus", "approved")
        out: list[Program] = []
        while True:
            data = self.http.get(f"{BASE}/advertisers", headers=self._headers(), params=params).json()
            rows = data.get("results") if isinstance(data, dict) else data
            rows = rows or []
            for r in rows:
                out.append(_to_program(r))
            if len(rows) < int(params["pageSize"]):
                return out
            params["Page"] += 1

    def _apply_config(self) -> tuple[str, str, str, str]:
        keys = (
            "FLEXOFFERS_TERMS_METHOD",
            "FLEXOFFERS_APPLY_METHOD",
            "FLEXOFFERS_APPLY_ID_PARAM",
            "FLEXOFFERS_APPLY_TERMS_PARAM",
        )
        values = [self.creds.get(k, "") for k in keys]
        if not all(values):
            raise TodoNotVerified(
                "flexoffers: zet " + ", ".join(keys) + " in .env volgens de ingelogde API-docs "
                "(methode en parameternamen staan niet in de publieke aankondiging)."
            )
        return values[0], values[1], values[2], values[3]

    def get_terms(self, advertiser_id: str) -> str:
        """Voorwaarden ophalen zodat Dylan ze leest voordat hij akkoord geeft."""
        terms_method, _, id_param, _ = self._apply_config()
        resp = self.http.request(terms_method, f"{BASE}/advertisers/advertiserTerms", headers=self._headers(), params={id_param: advertiser_id})
        return getattr(resp, "text", "")

    def apply(self, advertiser_id: str, *, dry_run: bool = True) -> ApplyResult:
        if dry_run:
            return ApplyResult(
                self.name,
                str(advertiser_id),
                "dry_run",
                "zou /advertisers/advertiserTerms tonen en na jouw akkoord /advertisers/applyAdvertiser aanroepen",
            )
        _, apply_method, id_param, terms_param = self._apply_config()
        self.http.request(
            apply_method,
            f"{BASE}/advertisers/applyAdvertiser",
            headers=self._headers(),
            params={id_param: advertiser_id, terms_param: "true"},
        )
        return ApplyResult(self.name, str(advertiser_id), "submitted", "aanvraag verstuurd via officiële API")

    def make_link(self, advertiser_id: str, url: Optional[str] = None, subid: Optional[str] = None) -> str:
        params = {"AdvertiserId": advertiser_id, "URL": url or ""}
        if subid:
            params["fobs"] = subid
        data = self.http.get(f"{BASE}/deeplink", headers=self._headers(), params=params).json()
        return data["deeplink"]


def _to_program(r: dict) -> Program:
    # Veldnamen van het antwoord zijn niet publiek gedocumenteerd: tolerant
    # parsen en controleren zodra de ingelogde docs beschikbaar zijn (TODO).
    status = str(r.get("applicationStatus") or r.get("ApplicationStatus") or "").lower()
    rel = {"approved": JOINED, "pending": PENDING, "": UNKNOWN}.get(status, NOT_JOINED)
    return Program(
        network="flexoffers",
        advertiser_id=str(r.get("id") or r.get("advertiserId") or ""),
        name=r.get("name") or r.get("advertiserName") or "",
        url=r.get("domainUrl") or r.get("url") or "",
        category=str(r.get("categoryNames") or r.get("category") or ""),
        relationship=rel,
        raw=r,
    )
