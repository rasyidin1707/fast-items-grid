from functools import lru_cache
from typing import List

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",  # allow extra env vars like POSTGRES_* used by docker-compose
    )

    app_env: str = Field(default="development", alias="APP_ENV")
    database_url: str = Field(..., alias="DATABASE_URL")
    redis_url: str = Field(..., alias="REDIS_URL")
    # Accept either a JSON list or a comma-separated string to avoid JSON decode errors on empty/invalid input.
    cors_origins: List[str] | str = Field(default="http://localhost:3000", alias="CORS_ORIGINS")
    cache_ttl_seconds: int = Field(default=60, alias="CACHE_TTL_SECONDS")
    page_size_default: int = 50
    page_size_max: int = 200

    @property
    def cors_origins_list(self) -> list[str]:
        if isinstance(self.cors_origins, list):
            return self.cors_origins
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
