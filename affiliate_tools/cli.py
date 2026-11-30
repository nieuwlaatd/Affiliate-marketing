"""CLI: `py -m affiliate_tools <command>` vanuit de repo-root.

Veiligheid:
- `apply` is standaard dry-run. `--execute` werkt alleen bij netwerken met
  een officiële aanvraag-API, vraagt per programma om bevestiging en heeft
  een dagmaximum. Al het andere komt in het handmatige aanvraagpakket.
- Er worden geen accounts aangemaakt en geen formulieren ingestuurd.
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path
from typing import Any, Callable, Mapping, Optional, Sequence

from .adapters import ADAPTERS, build_adapter
from .base import (
    JOINED,
    NOT_JOINED,
    PENDING,
    UNKNOWN,
    AffiliateToolsError,
    ApplyResult,
    NotConfigured,
    NotSupported,
    Program,
    TodoNotVerified,
)
from .config import PACKAGE_DIR, configured_networks, load_env
from .manual import build_pack, load_json
from .relevance import score
from .site_export import build_map, load_bike_urls, load_bike_urls_supabase, match_brand, write_outputs
from .state import StateStore

OUT_DIR = PACKAGE_DIR / "output"
CATEGORY_RELEVANCE = {"ebike": 100, "accessory": 75, "retailer": 70, "insurance": 60, "subnetwork": 40}
SEED_PREFIX = "seed:"


class Context:
    def __init__(
        self,
        env: Mapping[str, str],
        store: StateStore,
        out: Callable[[str], None] = print,
        confirm: Callable[[str], bool] = lambda q: input(q + " [y/N] ").strip().lower() == "y",
        adapter_factory: Callable[[str, Mapping[str, str]], Any] = build_adapter,
        out_dir: Path = OUT_DIR,
    ):
        self.env = env
        self.store = store
        self.out = out
        self.confirm = confirm
        self.adapter_factory = adapter_factory
        self.out_dir = out_dir
        self._seed: Optional[list[dict]] = None

    @property
    def seed(self) -> list[dict]:
        if self._seed is None:
            self._seed = load_json("programs_seed.json")["programs"]
        return self._seed


# -- commands -----------------------------------------------------------
def cmd_networks(ctx: Context, args: argparse.Namespace) -> int:
    configured = set(configured_networks(ctx.env)) | {"direct"}
    ctx.out(f"{'netwerk':<13}{'.env':<6}{'joined':<8}{'markt':<7}{'apply':<7}{'status':<8}{'links':<6}")
    for name, cls in ADAPTERS.items():
        c = cls.capabilities
        yn = lambda b: "ja" if b else "-"  # noqa: E731
        ctx.out(
            f"{name:<13}{yn(name in configured):<6}{yn(c.list_joined):<8}{yn(c.list_unjoined):<7}"
            f"{yn(c.apply_api):<7}{yn(c.status_api):<8}{yn(c.link_api):<6}"
        )
    return 0


def cmd_seed(ctx: Context, args: argparse.Namespace) -> int:
    n = 0
    for e in ctx.seed:
        p = Program(
            network=e["network"],
            advertiser_id=str(e.get("advertiser_id") or SEED_PREFIX + e["key"]),
            name=e["brand"],
            url=e.get("signup_url", ""),
            category=e.get("category", ""),
            relationship=e.get("status", UNKNOWN),
            commission=e.get("commission", ""),
            cookie_days=e.get("cookie_days"),
        )
        ctx.store.upsert_program(
            p,
            relevance=CATEGORY_RELEVANCE.get(e.get("category", ""), 50),
            source="seed",
            brand=e["brand"],
            notes=e.get("notes", ""),
        )
        n += 1
    ctx.out(f"{n} programma's uit programs_seed.json in state gezet.")
    return 0


def _networks(ctx: Context, requested: Optional[str]) -> list[str]:
    if requested:
        return [requested]
    return [n for n in configured_networks(ctx.env) if n in ADAPTERS]


def cmd_sync(ctx: Context, args: argparse.Namespace) -> int:
    nets = _networks(ctx, args.network)
    if not nets:
        ctx.out("Geen netwerk geconfigureerd in .env. Zie .env.example.")
        return 1
    for net in nets:
        try:
            adapter = ctx.adapter_factory(net, ctx.env)
        except NotConfigured as exc:
            ctx.out(f"[{net}] overgeslagen: {exc}")
            continue
        for rel in (JOINED, NOT_JOINED):
            filters: dict[str, Any] = {}
            if rel == NOT_JOINED and net == "cj" and args.keywords:
                filters["keywords"] = args.keywords
            try:
                programs = adapter.list_advertisers(rel, **filters)
            except (NotSupported, TodoNotVerified) as exc:
                ctx.out(f"[{net}] {rel}: {exc}")
                continue
            except AffiliateToolsError as exc:
                ctx.out(f"[{net}] {rel}: fout: {exc}")
                continue
            kept = 0
            for p in programs:
                rel_score = score(p.name, p.url, p.category)
                if rel != JOINED and rel_score < args.min_relevance:
                    continue  # irrelevante marketplace-programma's niet opslaan
                entry = match_brand(p.url, p.name, ctx.seed)
                ctx.store.upsert_program(p, relevance=rel_score, brand=entry["brand"] if entry else "")
                kept += 1
            ctx.out(f"[{net}] {rel}: {len(programs)} opgehaald, {kept} opgeslagen")
    return 0


def _candidates(ctx: Context, network: Optional[str], min_rel: int) -> list[Any]:
    return ctx.store.programs(network=network, relationship=[NOT_JOINED, UNKNOWN], min_relevance=min_rel)


def cmd_plan(ctx: Context, args: argparse.Namespace) -> int:
    rows = _candidates(ctx, args.network, args.min_relevance)[: args.limit]
    if not rows:
        ctx.out("Geen kandidaten. Draai eerst `seed` en/of `sync`.")
        return 0
    for r in rows:
        ctx.out(f"{r['relevance']:>3}  {r['network']:<11} {r['advertiser_id']:<22} {r['name']}  {r['commission']}")
    return 0


def cmd_apply(ctx: Context, args: argparse.Namespace) -> int:
    dry_run = not args.execute
    if args.ids:
        if not args.network:
            ctx.out("--ids vereist --network")
            return 2
        targets = [ctx.store.get_program(args.network, i) or {"network": args.network, "advertiser_id": i, "name": i} for i in args.ids.split(",")]
    else:
        targets = _candidates(ctx, args.network, args.min_relevance)[: args.limit]
    manual: list[dict] = []
    submitted = 0
    adapters: dict[str, Any] = {}
    for t in targets:
        net, adv = t["network"], str(t["advertiser_id"])
        if net not in adapters:
            try:
                adapters[net] = ctx.adapter_factory(net, ctx.env) if net in ADAPTERS else None
            except NotConfigured:
                adapters[net] = None
        adapter = adapters[net]
        if adapter is None or adv.startswith(SEED_PREFIX) or not adapter.capabilities.apply_api:
            manual.append(_seed_row(ctx, t))
            if adapter is not None and not adv.startswith(SEED_PREFIX):
                ctx.store.log_action("apply", ApplyResult(net, adv, "manual_required"), dry_run)
            continue
        if not dry_run:
            if ctx.store.count_actions_today(net, "apply") >= args.max_per_day:
                ctx.out(f"[{net}] dagmaximum ({args.max_per_day}) bereikt; rest morgen.")
                break
            terms = getattr(adapter, "get_terms", None)
            if terms:
                ctx.out(terms(adv)[:2000])
            if not ctx.confirm(f"Aanvragen bij {t['name']} ({net} {adv}) en voorwaarden accepteren?"):
                ctx.store.log_action("apply", ApplyResult(net, adv, "skipped"), dry_run)
                continue
        try:
            res = adapter.apply(adv, dry_run=dry_run)
        except TodoNotVerified as exc:
            ctx.out(f"[{net}] {exc}")
            manual.append(_seed_row(ctx, t))
            continue
        ctx.store.log_action("apply", res, dry_run)
        if res.outcome == "submitted":
            submitted += 1
            ctx.store.set_relationship(net, adv, PENDING)
        ctx.out(f"[{net}] {t['name']}: {res.outcome} {res.message}")
    if manual:
        hints = {n: cls.manual_apply_hint for n, cls in ADAPTERS.items()}
        md, csv_path = build_pack(_by_priority(manual), ctx.out_dir, contact_email=ctx.env.get("CONTACT_EMAIL", ""), manual_hints=hints)
        ctx.out(f"{len(manual)} programma's vereisen een handmatige aanvraag: {md}")
    ctx.out(("DRY-RUN: niets verstuurd." if dry_run else f"{submitted} aanvragen verstuurd."))
    return 0


def _by_priority(rows: list[dict]) -> list[dict]:
    """Seed-prioriteit eerst (1 = nu aanvragen), dan relevantie. Onbekend = 2."""
    return sorted(rows, key=lambda r: (int(r.get("priority") or 2), -int(r.get("relevance") or 0), r.get("brand") or ""))


def _seed_row(ctx: Context, row: Any) -> dict:
    d = dict(row) if not isinstance(row, dict) else row
    brand = d.get("brand") or d.get("name", "")
    for e in ctx.seed:
        if e["brand"] == brand:
            return {**e, **{k: v for k, v in d.items() if v not in (None, "")}, "signup_url": e.get("signup_url", "")}
    return {**d, "brand": brand}


def cmd_status(ctx: Context, args: argparse.Namespace) -> int:
    rows = ctx.store.programs(network=args.network, relationship=[PENDING, JOINED, UNKNOWN])
    adapters: dict[str, Any] = {}
    for r in rows:
        net, adv = r["network"], r["advertiser_id"]
        if adv.startswith(SEED_PREFIX) or net not in ADAPTERS:
            continue
        if net not in adapters:
            try:
                adapters[net] = ctx.adapter_factory(net, ctx.env)
            except NotConfigured:
                adapters[net] = None
        a = adapters[net]
        if a is None or not a.capabilities.status_api:
            continue
        try:
            new = a.get_status(adv)
        except AffiliateToolsError as exc:
            ctx.out(f"[{net}] {adv}: {exc}")
            continue
        if new != r["relationship"]:
            ctx.store.set_relationship(net, adv, new)
            ctx.out(f"[{net}] {r['name']}: {r['relationship']} -> {new}")
    return 0


def cmd_links(ctx: Context, args: argparse.Namespace) -> int:
    if args.source == "supabase":
        from .http import HttpClient

        bikes = load_bike_urls_supabase(ctx.env, HttpClient(min_interval=0.5))
    else:
        bikes = load_bike_urls()
    joined = [r for r in ctx.store.programs(relationship=[JOINED]) if r["brand"] and not r["advertiser_id"].startswith(SEED_PREFIX)]
    by_brand = {r["brand"]: r for r in joined if r["network"] != "direct"}
    made = 0
    adapters: dict[str, Any] = {}
    for b in bikes:
        entry = match_brand(b["url"], b["brand"], ctx.seed)
        if not entry or entry["brand"] not in by_brand:
            continue
        prog = by_brand[entry["brand"]]
        net = prog["network"]
        if args.network and net != args.network:
            continue
        if net not in adapters:
            adapters[net] = ctx.adapter_factory(net, ctx.env)
        try:
            link = adapters[net].make_link(prog["advertiser_id"], b["url"], subid=args.subid)
        except AffiliateToolsError as exc:
            ctx.out(f"[{net}] {b['url']}: {exc}")
            continue
        ctx.store.save_link(net, prog["advertiser_id"], b["url"], link, brand=entry["brand"])
        made += 1
    ctx.out(f"{made} trackinglinks gemaakt.")
    return 0


def cmd_export_site(ctx: Context, args: argparse.Namespace) -> int:
    seed_by_brand = {e["brand"]: e for e in ctx.seed}
    joined = []
    for r in ctx.store.programs(relationship=[JOINED]):
        if not r["brand"] or r["advertiser_id"].startswith(SEED_PREFIX):
            continue
        e = seed_by_brand.get(r["brand"], {})
        joined.append({"brand": r["brand"], "network": r["network"], "advertiser_id": r["advertiser_id"], "match": e.get("match", [])})
    site_map = build_map(joined, [dict(l) for l in ctx.store.links()])
    map_path, ts_path = write_outputs(site_map, ctx.out_dir)
    ctx.out(f"Geschreven: {map_path}\nVoorstel (niet toegepast): {ts_path}")
    return 0


def cmd_pack(ctx: Context, args: argparse.Namespace) -> int:
    rows = _by_priority([_seed_row(ctx, r) for r in _candidates(ctx, args.network, args.min_relevance)])[: args.limit]
    hints = {n: cls.manual_apply_hint for n, cls in ADAPTERS.items()}
    md, csv_path = build_pack(rows, ctx.out_dir, contact_email=ctx.env.get("CONTACT_EMAIL", ""), manual_hints=hints)
    ctx.out(f"Aanvraagpakket: {md}\nOverzicht: {csv_path}")
    return 0


def cmd_export_csv(ctx: Context, args: argparse.Namespace) -> int:
    path = ctx.out_dir / "programs.csv"
    n = ctx.store.export_csv(path)
    ctx.out(f"{n} rijen naar {path}")
    return 0


# -- parser -------------------------------------------------------------
def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(prog="affiliate_tools", description=__doc__.split("\n")[0])
    p.add_argument("--db", help="pad naar SQLite state (default affiliate_tools/state/programs.db)")
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("networks", help="welke netwerken wat via API ondersteunen")
    sub.add_parser("seed", help="onderzochte programma's in state zetten")
    s = sub.add_parser("sync", help="programma's ophalen via de officiële API's")
    s.add_argument("--network")
    s.add_argument("--keywords", default="bike", help="CJ: zoekterm voor niet-gejoinde adverteerders")
    s.add_argument("--min-relevance", type=int, default=40)
    s = sub.add_parser("plan", help="kandidaten om aan te vragen")
    s.add_argument("--network")
    s.add_argument("--min-relevance", type=int, default=50)
    s.add_argument("--limit", type=int, default=30)
    s = sub.add_parser("apply", help="aanvragen (standaard dry-run)")
    s.add_argument("--network")
    s.add_argument("--ids", help="komma-gescheiden advertiser-ID's")
    s.add_argument("--min-relevance", type=int, default=60)
    s.add_argument("--limit", type=int, default=10)
    s.add_argument("--execute", action="store_true", help="echt versturen (alleen netwerken met aanvraag-API)")
    s.add_argument("--max-per-day", type=int, default=5)
    s = sub.add_parser("status", help="status van aanvragen verversen")
    s.add_argument("--network")
    s = sub.add_parser("links", help="trackinglinks maken voor fietsen van gejoinde merken")
    s.add_argument("--network")
    s.add_argument("--source", choices=["static", "supabase"], default="static")
    s.add_argument("--subid", default="bestbikeforme")
    sub.add_parser("export-site", help="map voor ebike-data.ts schrijven (site wordt niet gewijzigd)")
    s = sub.add_parser("pack", help="handmatig aanvraagpakket maken")
    s.add_argument("--network")
    s.add_argument("--min-relevance", type=int, default=50)
    s.add_argument("--limit", type=int, default=25)
    sub.add_parser("export-csv", help="state als CSV")
    return p


COMMANDS = {
    "networks": cmd_networks,
    "seed": cmd_seed,
    "sync": cmd_sync,
    "plan": cmd_plan,
    "apply": cmd_apply,
    "status": cmd_status,
    "links": cmd_links,
    "export-site": cmd_export_site,
    "pack": cmd_pack,
    "export-csv": cmd_export_csv,
}


def main(argv: Optional[Sequence[str]] = None, ctx: Optional[Context] = None) -> int:
    args = build_parser().parse_args(argv)
    if ctx is None:
        ctx = Context(env=load_env(), store=StateStore(args.db))
    try:
        return COMMANDS[args.cmd](ctx, args)
    except AffiliateToolsError as exc:
        ctx.out(f"Fout: {exc}")
        return 1


if __name__ == "__main__":
    sys.exit(main())
