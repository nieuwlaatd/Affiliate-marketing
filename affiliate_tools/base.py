"""Gemeenschappelijke types en de adapter-interface."""

from __future__ import annotations

from abc import ABC
from dataclasses import dataclass, field
from typing import Any, Optional


# Genormaliseerde relatie-statussen, over alle netwerken heen.
JOINED = "joined"
PENDING = "pending"
NOT_JOINED = "notjoined"
DECLINED = "declined"
SUSPENDED = "suspended"
INVITED = "invited"
UNKNOWN = "unknown"

ALL_STATUSES = (JOINED, PENDING, NOT_JOINED, DECLINED, SUSPENDED, INVITED, UNKNOWN)


class AffiliateToolsError(Exception):
    """Basisfout voor dit package."""


class NotConfigured(AffiliateToolsError):
    """Credentials voor een netwerk ontbreken in .env."""


class NotSupported(AffiliateToolsError):
    """Het netwerk biedt deze functie niet via een officiële API."""


class TodoNotVerified(AffiliateToolsError):
    """De API bestaat mogelijk, maar de docs zitten achter een login of zijn
    niet geverifieerd. We verzinnen geen endpoints: eerst de docs lezen."""


@dataclass
class Program:
    """Eén adverteerder/programma binnen één netwerk."""

    network: str
    advertiser_id: str
    name: str
    url: str = ""
    category: str = ""
    relationship: str = UNKNOWN
    commission: str = ""
    cookie_days: Optional[int] = None
    deeplink_allowed: Optional[bool] = None
    tracking_link: str = ""
    raw: dict[str, Any] = field(default_factory=dict, repr=False)


@dataclass
class ApplyResult:
    network: str
    advertiser_id: str
    outcome: str  # dry_run | submitted | manual_required | skipped | error
    message: str = ""
    manual_url: str = ""


@dataclass(frozen=True)
class Capabilities:
    list_joined: bool = False
    list_unjoined: bool = False  # marketplace / niet-gejoinde adverteerders
    apply_api: bool = False  # aanvragen via officiële API
    status_api: bool = False
    link_api: bool = False  # deeplinks via API (of gedocumenteerd linkformaat)


class NetworkAdapter(ABC):
    """Gemeenschappelijke interface. Elke adapter implementeert wat zijn
    netwerk officieel ondersteunt en gooit NotSupported/TodoNotVerified voor
    de rest. Er wordt nooit gescraped of een formulier ingestuurd."""

    name: str = "base"
    capabilities: Capabilities = Capabilities()
    signup_url: str = ""
    # Waar je met de hand een programma aanvraagt (UI). {id} wordt ingevuld.
    manual_apply_hint: str = ""
    docs_url: str = ""

    def list_advertisers(self, relationship: str = JOINED, **filters: Any) -> list[Program]:
        raise NotSupported(f"{self.name}: list_advertisers({relationship}) niet beschikbaar via API")

    def apply(self, advertiser_id: str, *, dry_run: bool = True) -> ApplyResult:
        """Standaard: geen aanvraag-API, dus handmatig via de UI."""
        return ApplyResult(
            network=self.name,
            advertiser_id=str(advertiser_id),
            outcome="manual_required",
            message=f"{self.name} heeft geen officiële aanvraag-API; aanvragen via de UI.",
            manual_url=self.manual_apply_hint.format(id=advertiser_id),
        )

    def get_status(self, advertiser_id: str) -> str:
        raise NotSupported(f"{self.name}: get_status niet beschikbaar via API")

    def make_link(self, advertiser_id: str, url: Optional[str] = None, subid: Optional[str] = None) -> str:
        raise NotSupported(f"{self.name}: make_link niet beschikbaar")
