"""Nep-HTTP voor tests: geen netwerkverkeer, wel controle op wat er verstuurd wordt."""

from __future__ import annotations

import json
from typing import Any, Optional

from affiliate_tools.http import HttpClient


class FakeResponse:
    def __init__(self, status: int = 200, body: Any = None, text: Optional[str] = None, headers: Optional[dict] = None):
        self.status_code = status
        self._body = body
        self.text = text if text is not None else (json.dumps(body) if body is not None else "")
        self.headers = headers or {}

    def json(self) -> Any:
        return self._body if self._body is not None else json.loads(self.text)


class FakeSession:
    def __init__(self, *responses: FakeResponse):
        self.responses = list(responses)
        self.calls: list[dict] = []

    def request(self, method: str, url: str, **kwargs: Any) -> FakeResponse:
        self.calls.append({"method": method, "url": url, **kwargs})
        if not self.responses:
            raise AssertionError(f"onverwachte request: {method} {url}")
        r = self.responses.pop(0)
        if isinstance(r, Exception):
            raise r
        return r


class FakeClock:
    def __init__(self) -> None:
        self.now = 0.0
        self.sleeps: list[float] = []

    def __call__(self) -> float:
        return self.now

    def sleep(self, s: float) -> None:
        self.sleeps.append(s)
        self.now += s


def fake_http(*responses: FakeResponse, min_interval: float = 0.0) -> tuple[HttpClient, FakeSession, FakeClock]:
    session = FakeSession(*responses)
    clock = FakeClock()
    http = HttpClient(min_interval=min_interval, session=session, sleep=clock.sleep, clock=clock, jitter=lambda: 0.0)
    return http, session, clock
