"""Rakuten Advertising publisher API's.

Geverifieerd in de docs (2026-11-30, developers.rakutenadvertising.com/guides/...):
- Token: POST https://api.linksynergy.com/token
  `Authorization: Bearer base64(client_id:client_secret)`, form `scope={account-id}`.
  Antwoord: access_token, expires_in=3600, refresh_token.  (guides/access_tokens)
- GET  https://api.linksynergy.com/v2/advertisers?ships_to=US&deep_links=..&network=1&limit=..&page=..
  "Publishers can also use this API to find potential new advertisers to apply a
  partnership with."  (guides/advertisers)
- GET  https://api.linksynergy.com/v1/partnerships?partner_status=active|pending|...&limit<=200&page=..
- GET  https://api.linksynergy.com/v1/partnerships/{advertiser-id}  (guides/partnerships)
- POST https://api.linksynergy.com/v1/links/deep_links  {"url","advertiser_id","u1","name"}
  (guides/deep_link)
- Rate limit: 100 calls/minuut per API.

NIET beschikbaar: aanvragen. De Partnerships API is alleen-lezen (GET).
"""

from __future__ import annotations

import base64
import time
from typing import Any, Callable, Optional

from ..base import (
    DECLINED,
    INVITED,
    JOINED,
    NOT_JOINED,
    PENDING,
    SUSPENDED,
    UNKNOWN,
    Capabilities,
    NetworkAdapter,
    Program,
)
from ..http import HttpClient, HttpError

BASE = "https://api.linksynergy.com"
NETWORK_US = 1

_STATUS = {
    "active": JOINED,
    "pending": PENDING,
    "extended": INVITED,
    "self-removed": NOT_JOINED,
    "permanent-decline": DECLINED,
    "temp-decline": DECLINED,
    "permanent-remove": SUSPENDED,
    "temp-remove": SUSPENDED,
}
_STATUS_IN = {JOINED: "active", PENDING: "pending", INVITED: "extended"}


class RakutenAdapter(NetworkAdapter):
    name = "rakuten"
    capabilities = Capabilities(list_joined=True, list_unjoined=True, status_api=True, link_api=True)
    signup_url = "https://rakutenadvertising.com/en-us/publishers/"
    manual_apply_hint = "Rakuten publisher dashboard > Advertisers > zoek MID {id} > Apply"
    docs_url = "https://developers.rakutenadvertising.com/"

    def __init__(
        self,
        creds: dict[str, str],
        http: Optional[HttpClient] = None,
        clock: Callable[[], float] = time.time,
    ):
        raw = f"{creds['RAKUTEN_CLIENT_ID']}:{creds['RAKUTEN_CLIENT_SECRET']}".encode()
        self.token_key = base64.b64encode(raw).decode()
        self.account_id = creds["RAKUTEN_ACCOUNT_ID"]
        # 100/min => 0,6 s; 0,8 s voor marge.
        self.http = http or HttpClient(min_interval=0.8)
        self._clock = clock
        self._token: Optional[str] = None
        self._token_expiry = 0.0

    def _auth(self) -> dict[str, str]:
        if not self._token or self._clock() >= self._token_expiry:
            resp = self.http.post(
                f"{BASE}/token",
                headers={
                    "Authorization": f"Bearer {self.token_key}",
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                data={"scope": self.account_id},
            ).json()
            self._token = resp["access_token"]
            self._token_expiry = self._clock() + int(resp.get("expires_in", 3600)) - 60
        return {"Authorization": f"Bearer {self._token}", "Accept": "application/json"}

    def _paged(self, path: str, key: str, params: dict[str, Any]) -> list[dict]:
        out: list[dict] = []
        page = 1
        while True:
            data = self.http.get(f"{BASE}{path}", headers=self._auth(), params={**params, "page": page}).json()
            items = data.get(key) or []
            out.extend(items)
            meta = data.get("_metadata") or data.get("metadata") or {}
            total = int(meta.get("total") or 0)
            limit = int(meta.get("limit") or params.get("limit") or len(items) or 1)
            if not items or page * limit >= total:
                return out
            page += 1

    def list_advertisers(self, relationship: str = JOINED, **filters: Any) -> list[Program]:
        if relationship == NOT_JOINED:
            # Alle adverteerders (marketplace); filter later in state op niet-gejoind.
            params = {"ships_to": "US", "network": NETWORK_US, "limit": 100, **filters}
            rows = self._paged("/v2/advertisers", "advertisers", params)
            return [
                Program(
                    network=self.name,
                    advertiser_id=str(r.get("id", "")),
                    name=r.get("name", ""),
                    url=r.get("url", ""),
                    relationship=UNKNOWN,
                    deeplink_allowed=(r.get("features") or {}).get("deep_links"),
                    raw=r,
                )
                for r in rows
            ]
        params = {"network": NETWORK_US, "limit": 200, **filters}
        if relationship in _STATUS_IN:
            params["partner_status"] = _STATUS_IN[relationship]
        rows = self._paged("/v1/partnerships", "partnerships", params)
        return [_partnership_to_program(r) for r in rows]

    def get_status(self, advertiser_id: str) -> str:
        try:
            data = self.http.get(f"{BASE}/v1/partnerships/{advertiser_id}", headers=self._auth()).json()
        except HttpError as exc:
            if exc.status == 404:
                return NOT_JOINED
            raise
        return _STATUS.get((data.get("partnerships") or {}).get("status", ""), UNKNOWN)

    def make_link(self, advertiser_id: str, url: Optional[str] = None, subid: Optional[str] = None) -> str:
        if not url:
            raise ValueError("rakuten: deep_links vereist een product-URL")
        body: dict[str, Any] = {"url": url, "advertiser_id": int(advertiser_id)}
        if subid:
            body["u1"] = subid
        data = self.http.post(f"{BASE}/v1/links/deep_links", headers=self._auth(), json=body).json()
        return data["advertiser"]["deep_link"]["deep_link_url"]


def _partnership_to_program(r: dict) -> Program:
    adv = r.get("advertiser") or {}
    cats = adv.get("categories") or []
    return Program(
        network="rakuten",
        advertiser_id=str(adv.get("id", "")),
        name=adv.get("name", ""),
        category=", ".join(cats) if isinstance(cats, list) else str(cats),
        relationship=_STATUS.get(r.get("status", ""), UNKNOWN),
        raw=r,
    )
