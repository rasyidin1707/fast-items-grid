import json
import pytest

from app.db.schemas import ItemOut, ItemsQuery, ItemsResponse
from app.services.items import ItemsService


class FakeRedis:
    def __init__(self, store: dict[str, str]) -> None:
        self.store = store

    async def get(self, key: str) -> str | None:
        return self.store.get(key)

    async def set(self, key: str, value: str, ex: int | None = None) -> None:  # pragma: no cover - unused here
        self.store[key] = value


class FailSession:
    async def execute(self, *args, **kwargs):  # pragma: no cover - should not be called on cache hit
        raise AssertionError("DB should not be hit when cache is warm")


@pytest.mark.asyncio
async def test_list_items_returns_cached_payload() -> None:
    params = ItemsQuery(page=1, page_size=50, sort_by="created_at", sort_dir="desc")
    cached_response = ItemsResponse(
        items=[
            ItemOut(
                id=1,
                name="Cached item",
                category="beauty",
                status="completed",
                price=10.5,
                quantity=2,
                customer_name="Test",
                country="US",
                details={},
                created_at="2025-01-01T00:00:00Z",
                updated_at="2025-01-01T00:00:00Z",
            )
        ],
        total=1,
        page=1,
        page_size=50,
        total_pages=1,
    )
    redis_store = {}
    # Pre-seed cache
    fake_service = ItemsService(session=FailSession(), cache=FakeRedis(redis_store))
    redis_store[fake_service._cache_key(params)] = cached_response.model_dump_json()

    result = await fake_service.list_items(params)

    assert result.total == 1
    assert result.items[0].name == "Cached item"


@pytest.mark.asyncio
async def test_get_item_returns_cached_payload() -> None:
    cached_item = ItemOut(
        id=42,
        name="Cached detail",
        category="home",
        status="pending",
        price=99.9,
        quantity=5,
        customer_name="Detail User",
        country="GB",
        details={},
        created_at="2025-01-01T00:00:00Z",
        updated_at="2025-01-02T00:00:00Z",
    )
    store: dict[str, str] = {f"item:{cached_item.id}": cached_item.model_dump_json()}
    service = ItemsService(session=FailSession(), cache=FakeRedis(store))

    result = await service.get_item(cached_item.id)

    assert result.id == cached_item.id
    assert result.name == cached_item.name
