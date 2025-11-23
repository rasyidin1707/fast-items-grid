import json
import logging
from typing import Any

import sqlalchemy as sa
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.db.models import Item
from app.db.schemas import ItemOut, ItemsQuery, ItemsResponse
from app.utils.pagination import normalize_pagination, total_pages

logger = logging.getLogger(__name__)

SORTABLE_FIELDS: dict[str, Any] = {
    "created_at": Item.created_at,
    "price": Item.price,
    "name": Item.name,
}


class ItemsService:
    def __init__(self, session: AsyncSession, cache: Redis | None = None) -> None:
        self.session = session
        self.cache = cache

    def _cache_key(self, params: ItemsQuery) -> str:
        payload = params.model_dump()
        return f"items:{json.dumps(payload, sort_keys=True)}"

    def _item_cache_key(self, item_id: int) -> str:
        return f"item:{item_id}"

    async def list_items(self, params: ItemsQuery) -> ItemsResponse:
        page, page_size, offset = normalize_pagination(params.page, params.page_size, settings.page_size_max)
        sort_field = SORTABLE_FIELDS.get(params.sort_by, Item.created_at)
        order_by = sa.desc(sort_field) if params.sort_dir.lower() == "desc" else sa.asc(sort_field)

        cache_key = self._cache_key(params)
        if self.cache:
            cached = await self.cache.get(cache_key)
            if cached:
                logger.debug("Cache hit for %s", cache_key)
                payload = json.loads(cached)
                return ItemsResponse(**payload)

        filters = []
        if params.status:
            filters.append(Item.status == params.status)
        if params.category:
            filters.append(Item.category == params.category)
        if params.country:
            filters.append(Item.country == params.country)
        if params.search:
            pattern = f"%{params.search}%"
            filters.append(sa.or_(Item.name.ilike(pattern), Item.customer_name.ilike(pattern)))

        stmt = (
            sa.select(Item)
            .where(*filters)
            .order_by(order_by)
            .offset(offset)
            .limit(page_size)
        )
        total_stmt = sa.select(sa.func.count()).select_from(Item).where(*filters)

        items_result = await self.session.execute(stmt)
        items = [ItemOut.model_validate(item) for item in items_result.scalars().all()]

        total_result = await self.session.execute(total_stmt)
        total = int(total_result.scalar_one())

        response = ItemsResponse(
            items=items,
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages(total, page_size),
        )

        if self.cache:
            await self.cache.set(cache_key, response.model_dump_json(), ex=settings.cache_ttl_seconds)

        return response

    async def get_item(self, item_id: int) -> ItemOut:
        cache_key = self._item_cache_key(item_id)
        if self.cache:
            cached = await self.cache.get(cache_key)
            if cached:
                logger.debug("Cache hit for %s", cache_key)
                payload = json.loads(cached)
                return ItemOut(**payload)

        stmt = sa.select(Item).where(Item.id == item_id)
        result = await self.session.execute(stmt)
        item = result.scalar_one_or_none()
        if not item:
            raise ValueError("Item not found")

        item_out = ItemOut.model_validate(item)
        if self.cache:
            await self.cache.set(cache_key, item_out.model_dump_json(), ex=settings.cache_ttl_seconds)
        return item_out
