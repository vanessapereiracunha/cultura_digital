import pytest
from httpx import ASGITransport, AsyncClient

from app.api.middleware import RateLimitMiddleware
from main import app


@pytest.mark.asyncio
async def test_rate_limit_returns_429_when_exceeded(monkeypatch):
    monkeypatch.setattr(RateLimitMiddleware, "REQUESTS_PER_DAY", 1)
    monkeypatch.setattr("app.api.middleware.extract_user_id_from_auth_header", lambda _header: "rate-user")
    RateLimitMiddleware._limits.clear()

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        first = await ac.post("/")
        second = await ac.post("/")

    assert first.status_code in [404, 405]
    assert second.status_code == 429

    body = second.json()
    assert body["status"] == "error"
    assert body["error"]["code"] == "GENERATION_LIMIT_EXCEEDED"
    assert second.headers.get("x-ratelimit-remaining") == "0"
