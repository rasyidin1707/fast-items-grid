import functools
import logging
import time
from collections.abc import Callable
from typing import Any, ParamSpec, TypeVar

P = ParamSpec("P")
R = TypeVar("R")


def log_timing(logger: logging.Logger, label: str) -> Callable[[Callable[P, R]], Callable[P, R]]:
    """
    Decorator to log execution time for debugging slow spots.
    """

    def decorator(func: Callable[P, R]) -> Callable[P, R]:
        @functools.wraps(func)
        def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
            start = time.perf_counter()
            result = func(*args, **kwargs)
            elapsed_ms = (time.perf_counter() - start) * 1000
            logger.debug("%s took %.2f ms", label, elapsed_ms)
            return result

        return wrapper

    return decorator
