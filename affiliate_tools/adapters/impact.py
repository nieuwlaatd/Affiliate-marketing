"""impact.com Partner API (MediaPartners, v15).

Geverifieerd in de docs (2026-11-30):
- Base: https://api.impact.com/Mediapartners/{AccountSID}/ , HTTP Basic (SID:AuthToken).
  https://integrations.impact.com/partner-api-reference/partner-v15/readme/authentication.md
- GET  /Campaigns                 -> programma's waar je al bij zit (joined).
- GET  /Campaigns/{CampaignId}    -> 404 als je niet gejoind bent.
  https://integrations.impact.com/partner-api-reference/partner-v15/reference/programs/programs.md
- POST /Programs/{ProgramId}/TrackingLinks?DeepLink=...&subId1=... -> {"TrackingURL": ...}
  https://integrations.impact.com/partner-api-reference/partner-v15/reference/tracking-links/tracking-links.md
- Rate limit "General": 1000 requests/uur.
  https://integrations.impact.com/partner-api-reference/partner-v15/readme/rate-limits.md

NIET beschikbaar: aanvragen bij een programma (alleen via de UI; ook de
MCP-tools 'recommend_programs' adviseren alleen). De Product Marketplace
(niet-gejoinde merken) is gedocumenteerd als overzicht, maar het exacte
endpoint is niet geverifieerd -> TODO.
"""

from __future__ import annotations

from typing import Any, Optional

from ..base import (
    JOINED,
    NOT_JOINED,
    Capabilities,
    NetworkAdapter,
    Program,
    TodoNotVerified,
)
from ..http import HttpClient, HttpError

BASE = "https://api.impact.com"


class ImpactAdapter(NetworkAdapter):
    name = "impact"
    capabilities = Capabilities(list_joined=True, status_api=True, link_api=True)
    signup_url = "https://app.impact.com/signup/create-partner-account-flow.ihtml"
    manual_apply_hint = "impact.com partner-app > Brands > Explore > zoek programma {id} > Apply"
    docs_url = "https://integrations.impact.com/partner-api-reference"

    def __init__(self, creds: dict[str, str], http: Optional[HttpClient] = None):
        self.sid = creds["IMPACT_ACCOUNT_SID"]
        self.auth = (self.sid, creds["IMPACT_AUTH_TOKEN"])
        # 1000/uur => 3,6 s; iets ruimer om onder de limiet te blijven.
        self.http = http or HttpClient(min_interval=4.0)

    def _url(self, path: str) -> str:
        return f"{BASE}/Mediapartners/{self.sid}/{path.lstrip('/')}"

    def _get(self, url: str, **params: Any) -> dict:
        resp = self.http.get(url, auth=self.auth, params=params or None, headers={"Accept": "application/json"})
        return resp.json()

    def list_advertisers(self, relationship: str = JOINED, **filters: Any) -> list[Program]:
        if relationship != JOINED:
            raise TodoNotVerified(
                "impact: niet-gejoinde programma's staan in de Product Marketplace; het exacte "
                "endpoint is niet geverifieerd (zie partner-api-reference/reference/marketplace). "
                "Gebruik voorlopig de UI: Brands > Explore."
            )
        programs: list[Program] = []
        url: Optional[str] = self._url("Campaigns")
        params = {"PageSize": 100, **filters}
        while url:
            data = self._get(url, **params)
            for c in data.get("Campaigns", []):
                programs.append(_to_program(c))
            nxt = data.get("@nextpageuri") or ""
            url = f"{BASE}{nxt}" if nxt else None
            params = {}
        return programs

    def get_status(self, advertiser_id: str) -> str:
        try:
            self._get(self._url(f"Campaigns/{advertiser_id}"))
        except HttpError as exc:
            if exc.status == 404:
                return NOT_JOINED  # docs: 404 als je niet bij het programma zit
            raise
        return JOINED

    def make_link(self, advertiser_id: str, url: Optional[str] = None, subid: Optional[str] = None) -> str:
        params: dict[str, str] = {}
        if url:
            params["DeepLink"] = url
        if subid:
            params["subId1"] = subid
        resp = self.http.post(
            self._url(f"Programs/{advertiser_id}/TrackingLinks"),
            auth=self.auth,
            params=params,
            headers={"Accept": "application/json"},
        )
        return resp.json()["TrackingURL"]


def _to_program(c: dict) -> Program:
    status = (c.get("ContractStatus") or "").lower()
    return Program(
        network="impact",
        advertiser_id=str(c.get("CampaignId", "")),
        name=c.get("CampaignName", ""),
        url=c.get("CampaignUrl", ""),
        relationship=JOINED if status in ("", "active") else NOT_JOINED,
        deeplink_allowed=_bool(c.get("AllowsDeeplinking")),
        tracking_link=c.get("TrackingLink", ""),
        raw=c,
    )


def _bool(v: Any) -> Optional[bool]:
    if v is None:
        return None
    if isinstance(v, bool):
        return v
    return str(v).lower() == "true"
