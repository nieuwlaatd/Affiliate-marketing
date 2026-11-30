"""HTTP-client met throttling, retries en exponentiële backoff.

- Minimaal interval tussen requests per netwerk (onder de gedocumenteerde
  rate limit blijven, niet erop).
- Retry op 429/5xx en netwerkfouten; `Retry-After` wordt gerespecteerd.
- Andere 4xx worden niet herhaald: dat zijn fouten in de aanvraag zelf.
- Session, sleep en clock zijn injecteerbaar zodat tests geen netwerk raken.
"""

from __future__ import annotations

import random
import time
from typing import Any, Callable, Optional

from .base import AffiliateToolsError

RETRY_STATUSES = {429, 500, 502, 503, 504}
USER_AGENT = "affiliate-tools/0.1 (+official-api-client)"


class HttpError(AffiliateToolsError):
    def __init__(self, status: int, url: str, body: str = ""):
        self.status = status
        self.url = url
        self.body = body[:500]
        super().__init__(f"HTTP {status} voor {url}: {self.body}")


class HttpClient:
    def __init__(
        self,
        min_interval: float = 1.0,
        *,
        session: Any = None,
        max_retries: int = 4,
        backoff_base: float = 2.0,
        max_backoff: float = 120.0,
        timeout: float = 30.0,
        sleep: Callable[[float], None] = time.sleep,
        clock: Callable[[], float] = time.monotonic,
        jitter: Callable[[], float] = random.random,
    ):
        self.min_interval = min_interval
        self._session = session
        self.max_retries = max_retries
        self.backoff_base = backoff_base
        self.max_backoff = max_backoff
        self.timeout = timeout
        self._sleep = sleep
        self._clock = clock
        self._jitter = jitter
        self._last_request: Optional[float] = None

    @property
    def session(self) -> Any:
        if self._session is None:
            import requests  # lazy: tests hebben requests niet nodig

            self._session = requests.Session()
        return self._session

    def _throttle(self) -> None:
        if self._last_request is not None:
            wait = self.min_interval - (self._clock() - self._last_request)
            if wait > 0:
                self._sleep(wait)
        self._last_request = self._clock()

    def _backoff(self, attempt: int, retry_after: Optional[str]) -> float:
        if retry_after:
            try:
                return min(float(retry_after), self.max_backoff)
            except ValueError:
                pass  # HTTP-date vorm: val terug op exponentieel
        return min(self.backoff_base ** attempt + self._jitter(), self.max_backoff)

    def request(self, method: str, url: str, **kwargs: Any) -> Any:
        headers = {"User-Agent": USER_AGENT, **(kwargs.pop("headers", None) or {})}
        kwargs.setdefault("timeout", self.timeout)
        last_exc: Optional[Exception] = None
        for attempt in range(self.max_retries + 1):
            self._throttle()
            try:
                resp = self.session.request(method, url, headers=headers, **kwargs)
            except Exception as exc:  # ConnectionError/Timeout van requests
                if not _is_transient(exc) or attempt == self.max_retries:
                    raise
                last_exc = exc
                self._sleep(self._backoff(attempt + 1, None))
                continue
            if resp.status_code in RETRY_STATUSES and attempt < self.max_retries:
                self._sleep(self._backoff(attempt + 1, resp.headers.get("Retry-After")))
                continue
            if resp.status_code >= 400:
                raise HttpError(resp.status_code, url, getattr(resp, "text", ""))
            return resp
        raise AffiliateToolsError(f"Geen antwoord na retries: {last_exc}")

    def get(self, url: str, **kwargs: Any) -> Any:
        return self.request("GET", url, **kwargs)

    def post(self, url: str, **kwargs: Any) -> Any:
        return self.request("POST", url, **kwargs)


def _is_transient(exc: Exception) -> bool:
    name = type(exc).__name__
    return name in {"ConnectionError", "Timeout", "ReadTimeout", "ConnectTimeout", "ChunkedEncodingError"}
