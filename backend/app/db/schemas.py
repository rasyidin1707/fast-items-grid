from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class ItemBase(BaseModel):
    name: str
    category: str
    status: str
    price: float
    quantity: int
    customer_name: str
    country: str
    details: Optional[dict] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ItemOut(ItemBase):
    id: int


class ItemsResponse(BaseModel):
    items: list[ItemOut]
    total: int
    page: int
    page_size: int
    total_pages: int


class ItemsQuery(BaseModel):
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=50, ge=1, le=200)
    sort_by: str = Field(default="created_at")
    sort_dir: str = Field(default="desc")
    search: Optional[str] = None
    status: Optional[str] = None
    category: Optional[str] = None
    country: Optional[str] = None
