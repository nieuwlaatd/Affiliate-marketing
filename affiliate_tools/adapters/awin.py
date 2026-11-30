"""Awin Publisher API. ShareASale is per 2025 opgegaan in Awin (platform dicht
sinds 6 okt 2025); ShareASale-programma's vind je hier.

Geverifieerd in de docs (2026-11-30):
- Auth: `Authorization: Bearer <Personal Access Token>` (app.awin.com > User settings > API credentials).
  https://help.awin.com/apidocs/api-authentication.md
- GET  https://api.awin.com/publishers/{id}/programmes?relationship=joined|pending|suspended|rejected|notjoined&countryCode=US
  https://help.awin.com/apidocs/get-program-information.md
- GET  https://api.awin.com/publishers/{id}/programmedetails?advertiserId=..&relationship=any
  https://help.awin.com/apidocs/get-program-information-details-for-publisher.md
- POST https://api.awin.com/publishers/{id}/linkbuilder/generate        (1 link)
- POST https://api.awin.com/publishers/{id}/linkbuilder/generate-batch  (max 100)
  https://help.awin.com/apidocs/generatelink.md , generatebatchlinks.md
- Rate limit legacy-API's: 20 calls/minuut per gebruiker.
  https://help.awin.com/apidocs/introduction-to-awins-apis.md

NIET beschikbaar: aanvragen bij een programma. Er is alleen
`accept-invitation` voor uitnodigingen die een adverteerder jou stuurt; dat
accepteert voorwaarden namens jou en zit daarom bewust niet in deze tool.
"""

from __future__ import annotations

from typing import Any, Iterable, Optional

from ..base import (
    DECLINED,
    JOINED,
    NOT_JOINED,
    PENDING,
    SUSPENDED,
    UNKNOWN,
    Capabilities,
    NetworkAdapter,
    Program,
)
from ..http import HttpClient

BASE = "https://api.awin.com"
_REL_IN = {JOINED: "joined", PENDING: "pending", SUSPENDED: "suspended", DECLINED: "rejected", NOT_JOINED: "notjoined"}
_REL_OUT = {
    "joined": JOINED,
    "active": JOINED,
    "pending": PENDING,
    "suspended": SUSPENDED,
    "rejected": DECLINED,
    "notjoined": NOT_JOINED,
    "not joined": NOT_JOINED,
}
BATCH_MAX = 100


class AwinAdapter(NetworkAdapter):
    name = "awin"
    capabilities = Capabilities(list_joined=True, list_unjoined=True, status_api=True, link_api=True)
    signup_url = "https://www.awin.com/us/affiliates"
    manual_apply_hint = "https://ui.awin.com/merchant-profile/{id} (ingelogd: Join programme)"
    docs_url = "https://help.awin.com/apidocs"

    def __init__(self, creds: dict[str, str], http: Optional[HttpClient] = None, country: str = "US"):
        self.publisher_id = creds["AWIN_PUBLISHER_ID"]
        self.headers = {"Authorization": f"Bearer {creds['AWIN_API_TOKEN']}", "Accept": "application/json"}
        self.country = country
        # 20/min => 3 s; 3,2 s voor marge.
        self.http = http or HttpClient(min_interval=3.2)

    def _url(self, path: str) -> str:
        return f"{BASE}/publishers/{self.publisher_id}/{path}"

    def list_advertisers(self, relationship: str = JOINED, **filters: Any) -> list[Program]:
        params = {"relationship": _REL_IN.get(relationship, relationship)}
        if self.country:
            params["countryCode"] = self.country
        params.update(filters)
        rows = self.http.get(self._url("programmes"), headers=self.headers, params=params).json()
        rel = _REL_OUT.get(params["relationship"], UNKNOWN)
        return [_to_program(r, rel) for r in rows]

    def get_status(self, advertiser_id: str) -> str:
        data = self.http.get(
            self._url("programmedetails"),
            headers=self.headers,
            params={"advertiserId": advertiser_id, "relationship": "any"},
        ).json()
        status = ((data.get("programmeInfo") or {}).get("membershipStatus") or "").lower()
        return _REL_OUT.get(status, UNKNOWN)

    def make_link(self, advertiser_id: str, url: Optional[str] = None, subid: Optional[str] = None) -> str:
        body: dict[str, Any] = {"advertiserId": int(advertiser_id)}
        if url:
            body["destinationUrl"] = url
        if subid:
            body["parameters"] = {"clickref": subid}
        data = self.http.post(self._url("linkbuilder/generate"), headers=self.headers, json=body).json()
        return data["url"]

    def make_links_batch(self, items: Iterable[tuple[str, str]], subid: Optional[str] = None) -> list[dict]:
        """items: (advertiser_id, destination_url). Splitst in batches van 100."""
        items = list(items)
        out: list[dict] = []
        for i in range(0, len(items), BATCH_MAX):
            chunk = items[i : i + BATCH_MAX]
            reqs = []
            for adv, dest in chunk:
                r: dict[str, Any] = {"advertiserId": int(adv), "destinationUrl": dest}
                if subid:
                    r["parameters"] = {"clickref": subid}
                reqs.append(r)
            data = self.http.post(self._url("linkbuilder/generate-batch"), headers=self.headers, json={"requests": reqs}).json()
            for (adv, dest), resp in zip(chunk, data.get("responses", [])):
                ok = resp.get("status") == 200
                out.append(
                    {
                        "advertiser_id": adv,
                        "destination": dest,
                        "ok": ok,
                        "url": (resp.get("body") or {}).get("url", "") if ok else "",
                        "error": "" if ok else str(resp.get("body")),
                    }
                )
        return out


def _to_program(r: dict, rel: str) -> Program:
    return Program(
        network="awin",
        advertiser_id=str(r.get("id", "")),
        name=r.get("name", ""),
        url=r.get("displayUrl", ""),
        category=r.get("primarySector", "") or "",
        relationship=rel,
        tracking_link=r.get("clickThroughUrl", "") or "",
        raw=r,
    )
