from datetime import datetime

import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import JSONB

from app.db.base import Base


class Item(Base):
    __tablename__ = "items"

    id: sa.orm.Mapped[int] = sa.orm.mapped_column(sa.BigInteger, primary_key=True, autoincrement=True)
    name: sa.orm.Mapped[str] = sa.orm.mapped_column(sa.String(255), index=True)
    category: sa.orm.Mapped[str] = sa.orm.mapped_column(sa.String(100), index=True)
    status: sa.orm.Mapped[str] = sa.orm.mapped_column(sa.String(50), index=True)
    price: sa.orm.Mapped[float] = sa.orm.mapped_column(sa.Numeric(12, 2), index=True)
    quantity: sa.orm.Mapped[int] = sa.orm.mapped_column(sa.Integer)
    customer_name: sa.orm.Mapped[str] = sa.orm.mapped_column(sa.String(255))
    country: sa.orm.Mapped[str] = sa.orm.mapped_column(sa.String(100), index=True)
    details: sa.orm.Mapped[dict | None] = sa.orm.mapped_column(JSONB, nullable=True)
    created_at: sa.orm.Mapped[datetime] = sa.orm.mapped_column(
        sa.DateTime(timezone=True), server_default=sa.func.now(), index=True
    )
    updated_at: sa.orm.Mapped[datetime] = sa.orm.mapped_column(
        sa.DateTime(timezone=True), server_default=sa.func.now(), onupdate=sa.func.now()
    )

    __table_args__ = (
        sa.Index("ix_items_status_category_country", "status", "category", "country"),
        sa.Index("ix_items_created_at_price", "created_at", "price"),
    )
