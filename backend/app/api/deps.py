from collections.abc import AsyncIterator

import redis.asyncio as redis
from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, get_settings
from app.db.session import async_session

_redis_client: redis.Redis | None = None


def get_redis_client(redis_url: str) -> redis.Redis:
    global _redis_client
    if _redis_client is None:
        _redis_client = redis.from_url(redis_url, encoding="utf-8", decode_responses=True)
    return _redis_client


async def get_db() -> AsyncIterator[AsyncSession]:
    async with async_session() as session:
        yield session


async def get_redis_dep(settings: Settings = Depends(get_settings)) -> AsyncIterator[redis.Redis]:
    client = get_redis_client(settings.redis_url)
    try:
        yield client
    finally:
        # Connection pooling handles lifecycle; explicit close not required per request.
        ...
