"""Relevantiescore (0-100) voor US e-bike content.

Bewust simpel en uitlegbaar: trefwoorden in naam, URL en categorie. Doel is
een korte, gerichte aanvraaglijst, geen honderden willekeurige aanvragen
(dat laatste is precies wat netwerken als spam zien).
"""

from __future__ import annotations

import re

STRONG = (
    "e-bike", "ebike", "electric bike", "electric bicycle", "e bike", "emtb", "e-mtb",
    "bicycle", "bike", "cycling", "cycle",
)
KNOWN_BRANDS = (
    "aventon", "velotric", "rad power", "radpower", "lectric", "ride1up", "himiway", "tenways",
    "fiido", "mokwheel", "heybike", "velowave", "specialized", "trek", "electra", "super73",
    "engwe", "eunorau", "duotts", "samebike", "dyu", "vtuvia", "walfisk", "gazelle", "tern",
    "cannondale", "giant", "pedego", "blix", "gocycle", "cowboy", "jasion", "urtopia", "burley",
    "upway", "juiced", "ampler", "buzz", "hovsco", "addmotor", "magicycle", "lankeleisi",
)
MEDIUM = (
    "helmet", "bike lock", "u-lock", "lock", "bike rack", "hitch rack", "rack", "pannier",
    "bike light", "trailer", "cargo", "commut", "scooter", "outdoor", "insurance", "tire",
    "cycling apparel", "sporting goods", "sports", "recreation",
)
NEGATIVE = ("casino", "gambling", "crypto", "loan", "payday", "adult", "cbd", "vape")


def score(name: str = "", url: str = "", category: str = "", description: str = "") -> int:
    text = " ".join((name, url, category, description)).lower()
    if any(n in text for n in NEGATIVE):
        return 0
    s = 0
    if any(b in text for b in KNOWN_BRANDS):
        s += 90
    if any(re.search(rf"\b{re.escape(k)}", text) for k in STRONG):
        s += 35
    if any(k in text for k in MEDIUM):
        s += 20
    return min(s, 100)
