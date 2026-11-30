import base64
from urllib.parse import parse_qs, urlparse

import pytest

from affiliate_tools.adapters.awin import AwinAdapter
from affiliate_tools.adapters.cj import CJAdapter
from affiliate_tools.adapters.flexoffers import FlexOffersAdapter
from affiliate_tools.adapters.impact import ImpactAdapter
from affiliate_tools.adapters.rakuten import RakutenAdapter
from affiliate_tools.adapters.simple import (
    AmazonAdapter,
    AvantLinkAdapter,
    DirectAdapter,
    PartnerStackAdapter,
    SovrnAdapter,
)
from affiliate_tools.base import (
    DECLINED,
    INVITED,
    JOINED,
    NOT_JOINED,
    PENDING,
    NotSupported,
    TodoNotVerified,
)
from affiliate_tools.http import HttpError
from affiliate_tools.tests.fakes import FakeResponse, fake_http

# --- Impact -------------------------------------------------------------

IMPACT = {"IMPACT_ACCOUNT_SID": "IRabc", "IMPACT_AUTH_TOKEN": "tok"}


def test_impact_lists_joined_campaigns_with_pagination():
    http, s, _ = fake_http(
        FakeResponse(body={"Campaigns": [{"CampaignId": "111", "CampaignName": "Velotric", "ContractStatus": "Active", "TrackingLink": "https://velotric.sjv.io/c/1/2/111", "AllowsDeeplinking": "true"}], "@nextpageuri": "/Mediapartners/IRabc/Campaigns?Page=2"}),
        FakeResponse(body={"Campaigns": [{"CampaignId": "222", "CampaignName": "Super73", "ContractStatus": "Expired"}], "@nextpageuri": ""}),
    )
    progs = ImpactAdapter(IMPACT, http=http).list_advertisers(JOINED)
    assert [p.advertiser_id for p in progs] == ["111", "222"]
    assert progs[0].relationship == JOINED and progs[0].deeplink_allowed is True
    assert progs[1].relationship == NOT_JOINED
    assert s.calls[0]["url"] == "https://api.impact.com/Mediapartners/IRabc/Campaigns"
    assert s.calls[0]["auth"] == ("IRabc", "tok")
    assert s.calls[1]["url"] == "https://api.impact.com/Mediapartners/IRabc/Campaigns?Page=2"


def test_impact_unjoined_is_todo_not_invented():
    http, s, _ = fake_http()
    with pytest.raises(TodoNotVerified):
        ImpactAdapter(IMPACT, http=http).list_advertisers(NOT_JOINED)
    assert s.calls == []


def test_impact_status_404_means_not_joined():
    http, _, _ = fake_http(FakeResponse(404, text="not found"))
    assert ImpactAdapter(IMPACT, http=http).get_status("999") == NOT_JOINED


def test_impact_make_link_posts_deeplink():
    http, s, _ = fake_http(FakeResponse(body={"TrackingURL": "https://velotric.sjv.io/c/1/2/111?u=x"}))
    link = ImpactAdapter(IMPACT, http=http).make_link("111", "https://www.velotricbike.com/x", subid="bbfm")
    assert link.startswith("https://velotric.sjv.io/")
    call = s.calls[0]
    assert call["method"] == "POST"
    assert call["url"].endswith("/Mediapartners/IRabc/Programs/111/TrackingLinks")
    assert call["params"] == {"DeepLink": "https://www.velotricbike.com/x", "subId1": "bbfm"}


def test_impact_apply_is_manual():
    res = ImpactAdapter(IMPACT, http=fake_http()[0]).apply("111", dry_run=False)
    assert res.outcome == "manual_required"


# --- Awin ---------------------------------------------------------------

AWIN = {"AWIN_PUBLISHER_ID": "555", "AWIN_API_TOKEN": "pat"}


def test_awin_list_programmes_maps_relationship():
    http, s, _ = fake_http(FakeResponse(body=[{"id": 128329, "name": "Himiway", "displayUrl": "himiwaybike.com", "primarySector": "Sports"}]))
    progs = AwinAdapter(AWIN, http=http).list_advertisers(NOT_JOINED)
    assert progs[0].advertiser_id == "128329" and progs[0].relationship == NOT_JOINED
    call = s.calls[0]
    assert call["url"] == "https://api.awin.com/publishers/555/programmes"
    assert call["params"] == {"relationship": "notjoined", "countryCode": "US"}
    assert call["headers"]["Authorization"] == "Bearer pat"


def test_awin_status_uses_programmedetails():
    http, s, _ = fake_http(FakeResponse(body={"programmeInfo": {"membershipStatus": "pending"}}))
    assert AwinAdapter(AWIN, http=http).get_status("128329") == PENDING
    assert s.calls[0]["params"] == {"advertiserId": "128329", "relationship": "any"}


def test_awin_make_link_and_batch_split():
    http, s, _ = fake_http(FakeResponse(body={"url": "https://www.awin1.com/cread.php?awinmid=1&awinaffid=555"}))
    a = AwinAdapter(AWIN, http=http)
    assert "awin1.com" in a.make_link("1", "https://shop/x", subid="bbfm")
    assert s.calls[0]["json"] == {"advertiserId": 1, "destinationUrl": "https://shop/x", "parameters": {"clickref": "bbfm"}}

    items = [("1", f"https://shop/{i}") for i in range(150)]
    first = {"responses": [{"status": 200, "body": {"url": f"u{i}"}} for i in range(100)]}
    second = {"responses": [{"status": 200, "body": {"url": f"u{i}"}} for i in range(49)] + [{"status": 400, "body": {"error": "no deeplink"}}]}
    http2, s2, _ = fake_http(FakeResponse(body=first), FakeResponse(body=second))
    out = AwinAdapter(AWIN, http=http2).make_links_batch(items)
    assert len(s2.calls) == 2
    assert len(s2.calls[0]["json"]["requests"]) == 100
    assert len(out) == 150 and out[-1]["ok"] is False


# --- Rakuten ------------------------------------------------------------

RAK = {"RAKUTEN_CLIENT_ID": "cid", "RAKUTEN_CLIENT_SECRET": "sec", "RAKUTEN_ACCOUNT_ID": "3500000"}


def test_rakuten_token_flow_and_partnerships():
    http, s, _ = fake_http(
        FakeResponse(body={"access_token": "AT", "expires_in": 3600, "refresh_token": "RT", "token_type": "bearer"}),
        FakeResponse(body={"metadata": {"page": 1, "limit": 200, "total": 2}, "partnerships": [
            {"advertiser": {"id": 1, "name": "Specialized", "categories": ["Sports"]}, "status": "active"},
            {"advertiser": {"id": 2, "name": "X", "categories": []}, "status": "temp-decline"},
        ]}),
    )
    progs = RakutenAdapter(RAK, http=http, clock=lambda: 0).list_advertisers(JOINED)
    tok = s.calls[0]
    assert tok["url"] == "https://api.linksynergy.com/token"
    assert tok["headers"]["Authorization"] == "Bearer " + base64.b64encode(b"cid:sec").decode()
    assert tok["data"] == {"scope": "3500000"}
    assert s.calls[1]["url"] == "https://api.linksynergy.com/v1/partnerships"
    assert s.calls[1]["params"]["partner_status"] == "active"
    assert s.calls[1]["headers"]["Authorization"] == "Bearer AT"
    assert [p.relationship for p in progs] == [JOINED, DECLINED]


def test_rakuten_marketplace_paginates_and_reuses_token():
    page = lambda n, total: FakeResponse(body={"_metadata": {"page": n, "limit": 1, "total": total}, "advertisers": [{"id": n, "name": f"A{n}", "features": {"deep_links": True}}]})  # noqa: E731
    http, s, _ = fake_http(FakeResponse(body={"access_token": "AT", "expires_in": 3600}), page(1, 2), page(2, 2))
    progs = RakutenAdapter(RAK, http=http, clock=lambda: 0).list_advertisers(NOT_JOINED, limit=1)
    assert [p.advertiser_id for p in progs] == ["1", "2"]
    assert sum(1 for c in s.calls if c["url"].endswith("/token")) == 1
    assert s.calls[1]["params"]["ships_to"] == "US"


def test_rakuten_status_and_deeplink():
    http, s, _ = fake_http(
        FakeResponse(body={"access_token": "AT", "expires_in": 3600}),
        FakeResponse(body={"partnerships": {"status": "extended"}}),
        FakeResponse(body={"advertiser": {"deep_link": {"deep_link_url": "https://click.linksynergy.com/deeplink?id=x&mid=1&murl=y"}}}),
    )
    r = RakutenAdapter(RAK, http=http, clock=lambda: 0)
    assert r.get_status("1") == INVITED
    assert "linksynergy" in r.make_link("1", "https://www.specialized.com/us/en/x", subid="bbfm")
    assert s.calls[2]["json"] == {"url": "https://www.specialized.com/us/en/x", "advertiser_id": 1, "u1": "bbfm"}


# --- CJ -----------------------------------------------------------------

CJ = {"CJ_PERSONAL_ACCESS_TOKEN": "pat", "CJ_REQUESTOR_CID": "4567", "CJ_WEBSITE_ID": "12345"}
CJ_XML = """<?xml version="1.0" encoding="UTF-8"?>
<cj-api><advertisers total-matched="1" records-returned="1" page-number="1">
<advertiser><advertiser-id>1234567</advertiser-id><advertiser-name>Bike Shop</advertiser-name>
<program-url>http://www.bikeshop.com</program-url><relationship-status>notjoined</relationship-status>
<primary-category><parent>Sports</parent><child>Cycling</child></primary-category>
<actions><action><name>Online Sale</name><commission><default>5.00%</default></commission></action></actions>
</advertiser></advertisers></cj-api>"""
CJ_LINKS = """<cj-api><links total-matched="1" records-returned="1" page-number="1"><link>
<clickUrl>https://www.tkqlhce.com/click-12345-111</clickUrl></link></links></cj-api>"""


def test_cj_lookup_parses_xml():
    http, s, _ = fake_http(FakeResponse(text=CJ_XML))
    progs = CJAdapter(CJ, http=http).list_advertisers(NOT_JOINED, keywords="bike")
    p = progs[0]
    assert (p.advertiser_id, p.relationship, p.category, p.commission) == ("1234567", NOT_JOINED, "Sports / Cycling", "5.00%")
    params = s.calls[0]["params"]
    assert params["requestor-cid"] == "4567" and params["advertiser-ids"] == "notjoined" and params["keywords"] == "bike"
    assert s.calls[0]["url"] == "https://advertiser-lookup.api.cj.com/v2/advertiser-lookup"


def test_cj_make_link_homepage_and_deeplink_todo():
    http, s, _ = fake_http(FakeResponse(text=CJ_LINKS))
    cj = CJAdapter(CJ, http=http)
    assert cj.make_link("1234567") == "https://www.tkqlhce.com/click-12345-111"
    assert s.calls[0]["params"]["website-id"] == "12345"
    with pytest.raises(TodoNotVerified):
        cj.make_link("1234567", "https://www.bikeshop.com/p/1")


# --- FlexOffers ---------------------------------------------------------


def test_flexoffers_refuses_without_verified_config():
    fo = FlexOffersAdapter({"FLEXOFFERS_API_KEY": "k"}, http=fake_http()[0])
    with pytest.raises(TodoNotVerified):
        fo.list_advertisers()
    assert fo.apply("42").outcome == "dry_run"
    with pytest.raises(TodoNotVerified):
        fo.apply("42", dry_run=False)


def test_flexoffers_apply_uses_configured_names_only():
    creds = {
        "FLEXOFFERS_API_KEY": "k",
        "FLEXOFFERS_AUTH_HEADER": "X-Key",
        "FLEXOFFERS_TERMS_METHOD": "GET",
        "FLEXOFFERS_APPLY_METHOD": "POST",
        "FLEXOFFERS_APPLY_ID_PARAM": "advertiserId",
        "FLEXOFFERS_APPLY_TERMS_PARAM": "acceptTerms",
    }
    http, s, _ = fake_http(FakeResponse(text="terms..."), FakeResponse(body={}))
    fo = FlexOffersAdapter(creds, http=http)
    assert fo.get_terms("42") == "terms..."
    assert fo.apply("42", dry_run=False).outcome == "submitted"
    assert s.calls[1]["method"] == "POST" and s.calls[1]["url"].endswith("/advertisers/applyAdvertiser")
    assert s.calls[1]["params"] == {"advertiserId": "42", "acceptTerms": "true"}
    assert s.calls[1]["headers"]["X-Key"] == "k"


# --- Overige ------------------------------------------------------------


def test_partnerstack_marketplace_pagination():
    http, s, _ = fake_http(
        FakeResponse(body={"data": {"items": [{"key": "a", "name": "Bike SaaS", "website": "x.com"}], "has_more": True}}),
        FakeResponse(body={"data": {"items": [{"key": "b", "name": "B"}], "has_more": False}}),
    )
    progs = PartnerStackAdapter({"PARTNERSTACK_API_KEY": "k"}, http=http).list_advertisers(NOT_JOINED)
    assert [p.advertiser_id for p in progs] == ["a", "b"]
    assert s.calls[0]["url"] == "https://api.partnerstack.com/api/v2/marketplace/programs"
    assert s.calls[1]["params"]["starting_after"] == "a"


def test_avantlink_link_format():
    link = AvantLinkAdapter({"AVANTLINK_WEBSITE_ID": "W-1"}).make_link("M-9", "https://www.trekbikes.com/us/x?a=1", subid="bbfm")
    q = parse_qs(urlparse(link).query)
    assert link.startswith("https://www.avantlink.com/click.php?")
    assert q == {"tt": ["cl"], "merchant_id": ["M-9"], "website_id": ["W-1"], "url": ["https://www.trekbikes.com/us/x?a=1"], "ctc": ["bbfm"]}
    with pytest.raises(TodoNotVerified):
        AvantLinkAdapter({"AVANTLINK_WEBSITE_ID": "W-1"}).list_advertisers()


def test_sovrn_amazon_direct_links():
    s = SovrnAdapter({"SOVRN_API_KEY": "key1"}).make_link(url="https://shop.com/x")
    assert s.startswith("https://redirect.viglink.com?") and parse_qs(urlparse(s).query)["u"] == ["https://shop.com/x"]
    with pytest.raises(NotSupported):
        SovrnAdapter({"SOVRN_API_KEY": "key1"}).apply("x")

    a = AmazonAdapter({"AMAZON_ASSOCIATE_TAG": "bbfm-20"})
    assert parse_qs(urlparse(a.make_link(url="https://www.amazon.com/dp/B01?tag=old")).query)["tag"] == ["bbfm-20"]
    with pytest.raises(ValueError):
        a.make_link(url="https://example.com")

    d = DirectAdapter(codes={"mokwheel": {"param": "ref", "code": "abc"}})
    assert d.make_link("mokwheel", "https://www.mokwheel.com/p?x=1") == "https://www.mokwheel.com/p?x=1&ref=abc"
    assert d.apply("mokwheel").outcome == "manual_required"


def test_http_error_bubbles_for_auth_failures():
    http, _, _ = fake_http(FakeResponse(401, text="bad token"))
    with pytest.raises(HttpError):
        AwinAdapter(AWIN, http=http).list_advertisers(JOINED)
