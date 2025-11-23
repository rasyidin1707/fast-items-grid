from app.utils.pagination import normalize_pagination, total_pages


def test_normalize_pagination_clamps_page_and_size() -> None:
    page, page_size, offset = normalize_pagination(page=0, page_size=500, max_page_size=200)
    assert page == 1
    assert page_size == 200
    assert offset == 0


def test_total_pages_rounds_up() -> None:
    assert total_pages(total=1000, page_size=200) == 5
    assert total_pages(total=0, page_size=50) == 0
