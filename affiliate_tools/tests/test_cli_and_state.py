import json

import pytest

from affiliate_tools.base import JOINED, NOT_JOINED, PENDING, ApplyResult, Capabilities, NetworkAdapter, Program
from affiliate_tools.cli import Context, main
from affiliate_tools.config import configured_networks, creds_for, parse_env_file
from affiliate_tools.base import NotConfigured
from affiliate_tools.manual import build_pack, check_no_em_dash, load_json, pitch_text
from affiliate_tools.relevance import score
from affiliate_tools.site_export import build_map, load_bike_urls, match_brand
from affiliate_tools.state import StateStore


class StubAdapter(NetworkAdapter):
    """Adapter zonder netwerk die bijhoudt wat er gevraagd wordt."""

    name = "awin"
    capabilities = Capabilities(list_joined=True, list_unjoined=True, apply_api=False, status_api=True, link_api=True)
    manual_apply_hint = "https://ui.awin.com/merchant-profile/{id}"

    def __init__(self, apply_api=False):
        self.applied = []
        if apply_api:
            self.capabilities = Capabilities(apply_api=True, status_api=True)

    def list_advertisers(self, relationship=JOINED, **f):
        if relationship == JOINED:
            return [Program("awin", "128329", "Himiway Affiliate Program", "himiwaybike.com", "Sports", JOINED)]
        return [
            Program("awin", "27143", "Tenways US e-bike", "tenways.com", "", NOT_JOINED),
            Program("awin", "1", "Payday Loans Fast", "loans.com", "", NOT_JOINED),
        ]

    def apply(self, advertiser_id, *, dry_run=True):
        self.applied.append((advertiser_id, dry_run))
        return ApplyResult("awin", advertiser_id, "dry_run" if dry_run else "submitted")

    def get_status(self, advertiser_id):
        return JOINED

    def make_link(self, advertiser_id, url=None, subid=None):
        return f"https://www.awin1.com/cread.php?awinmid={advertiser_id}&ued={url}"


def make_ctx(tmp_path, adapter=None, confirm=lambda q: False, env=None):
    out = []
    ctx = Context(
        env=env if env is not None else {"AWIN_PUBLISHER_ID": "1", "AWIN_API_TOKEN": "t"},
        store=StateStore(":memory:"),
        out=out.append,
        confirm=confirm,
        adapter_factory=lambda net, env: adapter or StubAdapter(),
        out_dir=tmp_path,
    )
    return ctx, out


def test_env_parsing_and_creds(tmp_path):
    f = tmp_path / ".env"
    f.write_text('# c\nAWIN_PUBLISHER_ID=12\nexport AWIN_API_TOKEN="abc"\nEMPTY=\n', encoding="utf-8")
    env = parse_env_file(f)
    assert env["AWIN_API_TOKEN"] == "abc"
    assert configured_networks(env) == ["awin"]
    assert creds_for("awin", env)["AWIN_PUBLISHER_ID"] == "12"
    with pytest.raises(NotConfigured):
        creds_for("impact", env)


def test_relevance_scoring():
    assert score("Velotric", "velotricbike.com") >= 90
    assert 0 < score("Kryptonite bike lock") < 100
    assert score("Payday Loans Fast") == 0
    assert score("Accounting Software") == 0


def test_state_upsert_keeps_known_relationship():
    st = StateStore(":memory:")
    st.upsert_program(Program("awin", "1", "A", relationship=JOINED), relevance=80)
    st.upsert_program(Program("awin", "1", "A", relationship="unknown"), relevance=10)
    row = st.get_program("awin", "1")
    assert row["relationship"] == JOINED and row["relevance"] == 80


def test_seed_sync_plan(tmp_path):
    ctx, out = make_ctx(tmp_path)
    assert main(["seed"], ctx) == 0
    assert main(["sync", "--network", "awin"], ctx) == 0
    # relevante marketplace-programma's opgeslagen, irrelevante niet
    assert ctx.store.get_program("awin", "27143") is not None
    assert ctx.store.get_program("awin", "1") is None
    # Himiway uit de API is gekoppeld aan het seed-merk
    assert ctx.store.get_program("awin", "128329")["brand"] == "Himiway"
    assert ctx.store.get_program("awin", "128329")["relationship"] == JOINED
    out.clear()
    main(["plan", "--min-relevance", "50"], ctx)
    assert any("Tenways" in line for line in out)


def test_apply_is_dry_run_by_default_and_writes_pack(tmp_path):
    adapter = StubAdapter()
    ctx, out = make_ctx(tmp_path, adapter)
    main(["seed"], ctx)
    main(["sync", "--network", "awin"], ctx)
    assert main(["apply", "--limit", "50"], ctx) == 0
    assert adapter.applied == []  # awin heeft geen aanvraag-API: alles handmatig
    assert out[-1].startswith("DRY-RUN")
    pack = (tmp_path / "application_pack.md").read_text(encoding="utf-8")
    assert "Velotric" in pack and "ui.awin.com/merchant-profile/27143" in pack
    assert check_no_em_dash(pack)
    assert all(a["dry_run"] == 1 for a in ctx.store.actions())


def test_pack_orders_by_priority(tmp_path):
    ctx, out = make_ctx(tmp_path, env={})
    main(["seed"], ctx)
    main(["pack", "--limit", "40"], ctx)
    rows = (tmp_path / "application_pack.csv").read_text(encoding="utf-8").splitlines()[1:]
    prios = [int(r.split(",")[0]) for r in rows]
    assert prios == sorted(prios) and prios[0] == 1
    assert any("Specialized" in r for r in rows if r.startswith("3,"))


def test_execute_requires_confirmation_and_daily_cap(tmp_path):
    adapter = StubAdapter(apply_api=True)
    answers = iter([True, False, True])
    ctx, out = make_ctx(tmp_path, adapter, confirm=lambda q: next(answers))
    for i in ("10", "11", "12"):
        ctx.store.upsert_program(Program("awin", i, f"E-bike brand {i}", relationship=NOT_JOINED), relevance=90)
    main(["apply", "--network", "awin", "--execute", "--max-per-day", "1"], ctx)
    # eerste bevestigd en verstuurd, tweede geweigerd, derde stopt op dagmaximum
    assert adapter.applied == [("10", False)]
    assert ctx.store.get_program("awin", "10")["relationship"] == PENDING
    assert any("dagmaximum" in line for line in out)


def test_status_and_links_and_export(tmp_path):
    ctx, out = make_ctx(tmp_path)
    main(["seed"], ctx)
    ctx.store.upsert_program(Program("awin", "128329", "Himiway", relationship=PENDING), relevance=100, brand="Himiway")
    main(["status", "--network", "awin"], ctx)
    assert ctx.store.get_program("awin", "128329")["relationship"] == JOINED
    # links: statische catalogus heeft geen Himiway, dus voeg handmatig een link toe
    ctx.store.save_link("awin", "128329", "https://himiwaybike.com/x", "https://www.awin1.com/cread.php?awinmid=128329", brand="Himiway")
    main(["export-site"], ctx)
    data = json.loads((tmp_path / "site_affiliate_map.json").read_text(encoding="utf-8"))
    entry = next(e for e in data["entries"] if e["brand"] == "Himiway")
    assert entry["match"] == ["himiway"]
    assert entry["links"]["https://himiwaybike.com/x"].startswith("https://www.awin1.com/")
    assert (tmp_path / "proposed_tagging.ts.txt").exists()


def test_build_map_skips_direct_programs():
    m = build_map(
        [{"brand": "ENGWE", "network": "direct", "advertiser_id": "x", "match": ["engwe"]},
         {"brand": "Tenways (US)", "network": "awin", "advertiser_id": "27143", "match": ["tenways"]}],
        [{"network": "awin", "advertiser_id": "27143", "destination": "https://a", "tracking_url": "https://t"}],
        generated_at="2026-11-30T00:00:00+00:00",
    )
    assert [e["brand"] for e in m["entries"]] == ["Tenways (US)"]
    assert m["entries"][0]["links"] == {"https://a": "https://t"}


def test_match_brand_mirrors_site_logic():
    seed = load_json("programs_seed.json")["programs"]
    assert match_brand("https://www.trekbikes.com/x", "Trek", seed)["key"] == "trek"
    assert match_brand("https://eunorau-ebike.com/p", "Eunorau", seed)["key"] == "eunorau"
    assert match_brand("https://unknown.example", "Nobody", seed) is None


def test_static_catalog_loads():
    bikes = load_bike_urls()
    assert bikes and all(b["url"].startswith("http") for b in bikes)


def test_pitch_text_is_honest_and_clean():
    profile = load_json("site_profile.json")
    text = pitch_text(profile, "Velotric", "ebike", contact_email="me@example.com")
    assert "bestbikeforme.com" in text and "early-stage" in text
    assert check_no_em_dash(text)
    profile2 = {**profile, "monthly_visitors": 1200}
    assert "1,200 visitors" in pitch_text(profile2, "X")


def test_pack_csv(tmp_path):
    md, csv_path = build_pack([{"brand": "Fiido", "network": "awin", "advertiser_id": "85523", "category": "ebike"}], tmp_path,
                              manual_hints={"awin": "https://ui.awin.com/merchant-profile/{id}"})
    assert "85523" in csv_path.read_text(encoding="utf-8")


def test_seed_file_has_no_secrets_or_em_dashes():
    raw = (load_json.__globals__["DATA_DIR"] / "programs_seed.json").read_text(encoding="utf-8")
    assert "—" not in raw
    for e in json.loads(raw)["programs"]:
        assert "code" not in e  # referral-codes horen in ebike-data.ts/.env, niet in de seed
