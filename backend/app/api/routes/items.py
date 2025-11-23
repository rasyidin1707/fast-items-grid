from fastapi import APIRouter, Depends, HTTPException, Query, status
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db, get_redis_dep
from app.core.config import settings
from app.db.schemas import ItemOut, ItemsQuery, ItemsResponse
from app.services.items import ItemsService

router = APIRouter(tags=["items"])


@router.get("/items", response_model=ItemsResponse)
async def list_items(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=settings.page_size_default, ge=1, le=settings.page_size_max),
    sort_by: str = Query(default="created_at"),
    sort_dir: str = Query(default="desc"),
    search: str | None = Query(default=None),
    status: str | None = Query(default=None),
    category: str | None = Query(default=None),
    country: str | None = Query(default=None),
    session: AsyncSession = Depends(get_db),
    redis: Redis = Depends(get_redis_dep),
) -> ItemsResponse:
    params = ItemsQuery(
        page=page,
        page_size=page_size,
        sort_by=sort_by,
        sort_dir=sort_dir,
        search=search,
        status=status,
        category=category,
        country=country,
    )
    service = ItemsService(session, redis)
    return await service.list_items(params)


@router.get("/items/{item_id}", response_model=ItemOut)
async def get_item(
    item_id: int,
    session: AsyncSession = Depends(get_db),
    redis: Redis = Depends(get_redis_dep),
) -> ItemOut:
    service = ItemsService(session, redis)
    try:
        return await service.get_item(item_id)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
