import logging
from logging.config import dictConfig


def setup_logging() -> None:
    """
    Configure structured logging for the service.
    Kept minimal to work well inside containers.
    """
    dictConfig(
        {
            "version": 1,
            "disable_existing_loggers": False,
            "formatters": {
                "default": {
                    "format": "%(asctime)s | %(levelname)s | %(name)s | %(message)s",
                }
            },
            "handlers": {
                "default": {
                    "class": "logging.StreamHandler",
                    "formatter": "default",
                }
            },
            "loggers": {
                "uvicorn": {"handlers": ["default"], "level": "INFO"},
                "uvicorn.error": {"level": "INFO"},
                "uvicorn.access": {"level": "INFO"},
                "app": {"handlers": ["default"], "level": "INFO"},
            },
        }
    )
    logging.getLogger(__name__).debug("Logging configured")
