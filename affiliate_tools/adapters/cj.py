"""CJ Affiliate REST API's (XML-antwoorden).

Geverifieerd in de docs (2026-11-30, developers.cj.com, JS-gerenderd):
- Auth: `Authorization: Bearer <personal access token>`.
- GET https://advertiser-lookup.api.cj.com/v2/advertiser-lookup
  requestor-cid (verplicht), advertiser-ids=joined|notjoined|<CIDs>, keywords,
  page-number, records-per-page (max 100). Limiet: 25 calls/minuut.
  https://developers.cj.com/docs/rest-apis/advertiser-lookup
- GET https://link-search.api.cj.com/v2/link-search
  website-id (PID), advertiser-ids, link-type, page-number, records-per-page.
  Antwoord bevat per link <clickUrl>. Limiet: 25 calls/minuut.
  https://developers.cj.com/docs/rest-apis/link-search

NIET beschikbaar: aanvragen (alleen via CJ Account Manager).
TODO: deeplinks naar willekeurige product-URL's. CJ's deeplink-formaat staat in
de help-center artikelen achter de login; niet geverifieerd, dus niet gebouwd.
"""

from __future__ import annotations

import xml.etree.ElementTree as ET
from typing import Any, Optional

from ..base import (
    JOINED,
    NOT_JOINED,
    UNKNOWN,
    Capabilities,
    NetworkAdapter,
    Program,
    TodoNotVerified,
)
from ..http import HttpClient

LOOKUP = "https://advertiser-lookup.api.cj.com/v2/advertiser-lookup"
LINKS = "https://link-search.api.cj.com/v2/link-search"
_REL = {"joined": JOINED, "notjoined": NOT_JOINED}


class CJAdapter(NetworkAdapter):
    name = "cj"
    capabilities = Capabilities(list_joined=True, list_unjoined=True, status_api=True, link_api=True)
    signup_url = "https://signup.cj.com/member/signup/publisher/"
    manual_apply_hint = "CJ Account Manager > Advertisers > zoek CID {id} > Apply to Program"
    docs_url = "https://developers.cj.com/"

    def __init__(self, creds: dict[str, str], http: Optional[HttpClient] = None):
        self.headers = {"Authorization": f"Bearer {creds['CJ_PERSONAL_ACCESS_TOKEN']}"}
        self.cid = creds["CJ_REQUESTOR_CID"]
        self.website_id = creds["CJ_WEBSITE_ID"]
        # 25/min => 2,4 s; 2,6 s voor marge.
        self.http = http or HttpClient(min_interval=2.6)

    def _lookup(self, **params: Any) -> list[Program]:
        out: list[Program] = []
        page = 1
        while True:
            q = {"requestor-cid": self.cid, "records-per-page": 100, "page-number": page, **params}
            root = ET.fromstring(self.http.get(LOOKUP, headers=self.headers, params=q).text)
            node = root.find("advertisers")
            if node is None:
                return out
            for a in node.findall("advertiser"):
                out.append(_to_program(a))
            matched = int(node.get("total-matched", "0"))
            returned = int(node.get("records-returned", "0"))
            if returned == 0 or page * 100 >= matched:
                return out
            page += 1

    def list_advertisers(self, relationship: str = JOINED, **filters: Any) -> list[Program]:
        ids = "joined" if relationship == JOINED else "notjoined"
        return self._lookup(**{"advertiser-ids": ids, **filters})

    def get_status(self, advertiser_id: str) -> str:
        found = self._lookup(**{"advertiser-ids": advertiser_id})
        return found[0].relationship if found else UNKNOWN

    def make_link(self, advertiser_id: str, url: Optional[str] = None, subid: Optional[str] = None) -> str:
        if url:
            raise TodoNotVerified(
                "cj: deeplinks naar een specifieke product-URL zijn niet geverifieerd (help-artikel "
                "achter login). Lees 'Deep Link Automation' in het CJ Support Center en voeg het formaat toe."
            )
        q = {"website-id": self.website_id, "advertiser-ids": advertiser_id, "link-type": "Text Link", "records-per-page": 10}
        root = ET.fromstring(self.http.get(LINKS, headers=self.headers, params=q).text)
        for el in root.iter("clickUrl"):
            if el.text:
                return el.text.strip()
        raise LookupError(f"cj: geen text link gevonden voor advertiser {advertiser_id}")


def _text(el: ET.Element, tag: str) -> str:
    found = el.find(tag)
    return (found.text or "").strip() if found is not None else ""


def _to_program(a: ET.Element) -> Program:
    cat = a.find("primary-category")
    category = ""
    if cat is not None:
        category = " / ".join(x for x in (_text(cat, "parent"), _text(cat, "child")) if x)
    commission = ""
    default = a.find("actions/action/commission/default")
    if default is not None and default.text:
        commission = default.text.strip()
    return Program(
        network="cj",
        advertiser_id=_text(a, "advertiser-id"),
        name=_text(a, "advertiser-name"),
        url=_text(a, "program-url"),
        category=category,
        relationship=_REL.get(_text(a, "relationship-status").lower(), UNKNOWN),
        commission=commission,
    )
