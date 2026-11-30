"""Adapter-registry: netwerknaam -> adapterklasse."""

from __future__ import annotations

from typing import Mapping, Optional

from ..base import NetworkAdapter
from ..config import creds_for
from ..http import HttpClient
from .awin import AwinAdapter
from .cj import CJAdapter
from .flexoffers import FlexOffersAdapter
from .impact import ImpactAdapter
from .rakuten import RakutenAdapter
from .simple import (
    AmazonAdapter,
    AvantLinkAdapter,
    DirectAdapter,
    PartnerStackAdapter,
    SovrnAdapter,
)

ADAPTERS: dict[str, type[NetworkAdapter]] = {
    "impact": ImpactAdapter,
    "awin": AwinAdapter,
    "cj": CJAdapter,
    "rakuten": RakutenAdapter,
    "avantlink": AvantLinkAdapter,
    "flexoffers": FlexOffersAdapter,
    "partnerstack": PartnerStackAdapter,
    "sovrn": SovrnAdapter,
    "amazon": AmazonAdapter,
    "direct": DirectAdapter,
}


def build_adapter(network: str, env: Mapping[str, str], http: Optional[HttpClient] = None) -> NetworkAdapter:
    cls = ADAPTERS[network]
    if network == "direct":
        return DirectAdapter()
    creds = creds_for(network, env)
    return cls(creds, http=http)  # type: ignore[call-arg]


__all__ = ["ADAPTERS", "build_adapter"]
