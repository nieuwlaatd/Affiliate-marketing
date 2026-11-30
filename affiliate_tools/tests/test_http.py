import pytest

from affiliate_tools.http import HttpError
from affiliate_tools.tests.fakes import FakeResponse, fake_http


def test_throttle_enforces_min_interval():
    http, session, clock = fake_http(FakeResponse(body={}), FakeResponse(body={}), min_interval=3.0)
    http.get("https://x/1")
    http.get("https://x/2")
    assert clock.sleeps == [3.0]
    assert len(session.calls) == 2


def test_retry_after_is_respected_on_429():
    http, session, clock = fake_http(
        FakeResponse(429, text="slow down", headers={"Retry-After": "7"}),
        FakeResponse(body={"ok": True}),
    )
    assert http.get("https://x").json() == {"ok": True}
    assert clock.sleeps == [7.0]


def test_exponential_backoff_on_5xx_then_gives_up():
    http, session, clock = fake_http(*[FakeResponse(503, text="down") for _ in range(5)])
    http.max_retries = 4
    with pytest.raises(HttpError) as exc:
        http.get("https://x")
    assert exc.value.status == 503
    assert clock.sleeps == [2.0, 4.0, 8.0, 16.0]


def test_no_retry_on_4xx():
    http, session, _ = fake_http(FakeResponse(403, text="forbidden"))
    with pytest.raises(HttpError):
        http.get("https://x")
    assert len(session.calls) == 1


def test_transient_connection_error_is_retried():
    class ConnectionError(Exception):
        pass

    http, session, clock = fake_http(ConnectionError("reset"), FakeResponse(body={"ok": 1}))
    assert http.get("https://x").json() == {"ok": 1}
    assert clock.sleeps == [2.0]


def test_user_agent_is_set():
    http, session, _ = fake_http(FakeResponse(body={}))
    http.get("https://x", headers={"A": "b"})
    assert session.calls[0]["headers"]["A"] == "b"
    assert "affiliate-tools" in session.calls[0]["headers"]["User-Agent"]
