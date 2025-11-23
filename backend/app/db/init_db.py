import asyncio
import os
from datetime import datetime, timedelta, timezone
from random import choice, randint, uniform

import sqlalchemy as sa
from faker import Faker

from app.core.config import settings
from app.db.base import Base
from app.db.models import Item
from app.db.session import async_session, engine

fake = Faker()


async def create_tables() -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def get_item_count() -> int:
    async with async_session() as session:
        result = await session.execute(sa.select(sa.func.count()).select_from(Item))
        return int(result.scalar_one())


def generate_item_payload() -> dict:
    status_choices = ["pending", "completed", "cancelled", "processing"]
    categories = ["electronics", "fashion", "home", "sports", "beauty", "grocery"]
    countries = ["US", "GB", "DE", "FR", "CA", "AU", "BR", "IN"]

    created_at = fake.date_time_between(start_date="-180d", end_date="now", tzinfo=timezone.utc)
    updated_at = created_at + timedelta(days=randint(0, 10))

    return {
        "name": fake.catch_phrase(),
        "category": choice(categories),
        "status": choice(status_choices),
        "price": round(uniform(5, 5000), 2),
        "quantity": randint(1, 50),
        "customer_name": fake.name(),
        "country": choice(countries),
        "details": {"email": fake.email(), "sku": fake.ean(length=8)},
        "created_at": created_at,
        "updated_at": updated_at,
    }


async def seed_items(target_count: int = 100_000, chunk_size: int = 5_000) -> None:
    await create_tables()
    existing = await get_item_count()
    force_seed = os.getenv("FORCE_SEED", "false").lower() == "true"
    if existing >= target_count and not force_seed:
        print(f"[seed] Skipping seeding; {existing} records already present.")
        return

    to_create = target_count - existing if not force_seed else target_count
    if to_create <= 0:
        print("[seed] Nothing to create.")
        return

    print(f"[seed] Inserting {to_create} records (existing={existing})...")
    total_inserted = 0
    async with async_session() as session:
        while total_inserted < to_create:
            batch_size = min(chunk_size, to_create - total_inserted)
            payload = [generate_item_payload() for _ in range(batch_size)]
            await session.execute(sa.insert(Item), payload)
            await session.commit()
            total_inserted += batch_size
            print(f"[seed] Inserted {total_inserted}/{to_create}")
    print("[seed] Done.")


async def main() -> None:
    await seed_items()


if __name__ == "__main__":
    asyncio.run(main())
