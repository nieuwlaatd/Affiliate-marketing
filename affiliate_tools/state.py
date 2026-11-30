"""Lokale state (SQLite): status per programma, actielog, gegenereerde links.

Bestand staat standaard in affiliate_tools/state/programs.db (gitignored).
"""

from __future__ import annotations

import csv
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterable, Optional

from .base import ApplyResult, Program, UNKNOWN

DEFAULT_DB = Path(__file__).resolve().parent / "state" / "programs.db"

SCHEMA = """
CREATE TABLE IF NOT EXISTS programs (
    network TEXT NOT NULL,
    advertiser_id TEXT NOT NULL,
    name TEXT NOT NULL DEFAULT '',
    url TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT '',
    relationship TEXT NOT NULL DEFAULT 'unknown',
    relevance INTEGER NOT NULL DEFAULT 0,
    commission TEXT NOT NULL DEFAULT '',
    cookie_days INTEGER,
    deeplink_allowed INTEGER,
    tracking_link TEXT NOT NULL DEFAULT '',
    brand TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT 'api',
    notes TEXT NOT NULL DEFAULT '',
    first_seen TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (network, advertiser_id)
);
CREATE TABLE IF NOT EXISTS actions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ts TEXT NOT NULL,
    network TEXT NOT NULL,
    advertiser_id TEXT NOT NULL,
    action TEXT NOT NULL,
    dry_run INTEGER NOT NULL,
    outcome TEXT NOT NULL,
    message TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS links (
    network TEXT NOT NULL,
    advertiser_id TEXT NOT NULL,
    destination TEXT NOT NULL,
    tracking_url TEXT NOT NULL,
    brand TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    PRIMARY KEY (network, advertiser_id, destination)
);
"""


def _now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


class StateStore:
    def __init__(self, path: Optional[Path | str] = None):
        if str(path) == ":memory:":
            self.path: Optional[Path] = None
        else:
            self.path = Path(path) if path else DEFAULT_DB
        if self.path is not None:
            self.path.parent.mkdir(parents=True, exist_ok=True)
        self.conn = sqlite3.connect(str(self.path) if self.path else ":memory:")
        self.conn.row_factory = sqlite3.Row
        self.conn.executescript(SCHEMA)

    def close(self) -> None:
        self.conn.close()

    # -- programs -------------------------------------------------------
    def upsert_program(self, p: Program, relevance: int = 0, source: str = "api", brand: str = "", notes: str = "") -> None:
        now = _now()
        existing = self.get_program(p.network, p.advertiser_id)
        # Een onbekende relatie overschrijft nooit een bekende.
        relationship = p.relationship
        if relationship == UNKNOWN and existing is not None:
            relationship = existing["relationship"]
        self.conn.execute(
            """
            INSERT INTO programs (network, advertiser_id, name, url, category, relationship, relevance,
                commission, cookie_days, deeplink_allowed, tracking_link, brand, source, notes, first_seen, updated_at)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
            ON CONFLICT(network, advertiser_id) DO UPDATE SET
                name=excluded.name,
                url=CASE WHEN excluded.url != '' THEN excluded.url ELSE programs.url END,
                category=CASE WHEN excluded.category != '' THEN excluded.category ELSE programs.category END,
                relationship=excluded.relationship,
                relevance=MAX(programs.relevance, excluded.relevance),
                commission=CASE WHEN excluded.commission != '' THEN excluded.commission ELSE programs.commission END,
                cookie_days=COALESCE(excluded.cookie_days, programs.cookie_days),
                deeplink_allowed=COALESCE(excluded.deeplink_allowed, programs.deeplink_allowed),
                tracking_link=CASE WHEN excluded.tracking_link != '' THEN excluded.tracking_link ELSE programs.tracking_link END,
                brand=CASE WHEN excluded.brand != '' THEN excluded.brand ELSE programs.brand END,
                notes=CASE WHEN excluded.notes != '' THEN excluded.notes ELSE programs.notes END,
                updated_at=excluded.updated_at
            """,
            (
                p.network,
                str(p.advertiser_id),
                p.name,
                p.url,
                p.category,
                relationship,
                relevance,
                p.commission,
                p.cookie_days,
                None if p.deeplink_allowed is None else int(p.deeplink_allowed),
                p.tracking_link,
                brand,
                source,
                notes,
                now,
                now,
            ),
        )
        self.conn.commit()

    def set_relationship(self, network: str, advertiser_id: str, relationship: str) -> None:
        self.conn.execute(
            "UPDATE programs SET relationship=?, updated_at=? WHERE network=? AND advertiser_id=?",
            (relationship, _now(), network, str(advertiser_id)),
        )
        self.conn.commit()

    def get_program(self, network: str, advertiser_id: str) -> Optional[sqlite3.Row]:
        return self.conn.execute(
            "SELECT * FROM programs WHERE network=? AND advertiser_id=?", (network, str(advertiser_id))
        ).fetchone()

    def programs(
        self,
        network: Optional[str] = None,
        relationship: Optional[Iterable[str]] = None,
        min_relevance: int = 0,
    ) -> list[sqlite3.Row]:
        sql = "SELECT * FROM programs WHERE relevance >= ?"
        args: list = [min_relevance]
        if network:
            sql += " AND network = ?"
            args.append(network)
        if relationship:
            rels = list(relationship)
            sql += f" AND relationship IN ({','.join('?' * len(rels))})"
            args.extend(rels)
        sql += " ORDER BY relevance DESC, network, name"
        return list(self.conn.execute(sql, args))

    # -- actions --------------------------------------------------------
    def log_action(self, action: str, result: ApplyResult, dry_run: bool) -> None:
        self.conn.execute(
            "INSERT INTO actions (ts, network, advertiser_id, action, dry_run, outcome, message) VALUES (?,?,?,?,?,?,?)",
            (_now(), result.network, result.advertiser_id, action, int(dry_run), result.outcome, result.message),
        )
        self.conn.commit()

    def count_actions_today(self, network: str, action: str, outcome: str = "submitted") -> int:
        today = _now()[:10]
        row = self.conn.execute(
            "SELECT COUNT(*) FROM actions WHERE network=? AND action=? AND outcome=? AND substr(ts,1,10)=?",
            (network, action, outcome, today),
        ).fetchone()
        return int(row[0])

    def actions(self) -> list[sqlite3.Row]:
        return list(self.conn.execute("SELECT * FROM actions ORDER BY id"))

    # -- links ----------------------------------------------------------
    def save_link(self, network: str, advertiser_id: str, destination: str, tracking_url: str, brand: str = "") -> None:
        self.conn.execute(
            """INSERT INTO links (network, advertiser_id, destination, tracking_url, brand, created_at)
               VALUES (?,?,?,?,?,?)
               ON CONFLICT(network, advertiser_id, destination) DO UPDATE SET
               tracking_url=excluded.tracking_url, brand=excluded.brand, created_at=excluded.created_at""",
            (network, str(advertiser_id), destination, tracking_url, brand, _now()),
        )
        self.conn.commit()

    def links(self) -> list[sqlite3.Row]:
        return list(self.conn.execute("SELECT * FROM links ORDER BY brand, destination"))

    # -- export ---------------------------------------------------------
    def export_csv(self, path: Path) -> int:
        rows = self.programs()
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open("w", newline="", encoding="utf-8") as fh:
            w = csv.writer(fh)
            cols = rows[0].keys() if rows else ["network", "advertiser_id", "name"]
            w.writerow(cols)
            for r in rows:
                w.writerow([r[c] for c in cols])
        return len(rows)
