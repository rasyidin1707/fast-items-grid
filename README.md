# Fast Items - High-Performance Data Grid

FastAPI + Next.js assessment showcasing a cached, paginated, and virtualized table over 100k+ rows. Runs end-to-end with Docker Compose.

## Tech Stack
- FastAPI (Python 3.11), async SQLAlchemy 2.0, Pydantic v2
- PostgreSQL for durable storage; Redis for hot-path caching
- Next.js 14 (App Router, TypeScript), Tailwind CSS, TanStack Query/Table/Virtual
- Docker & Docker Compose for one-command startup

## Getting Started
1) Prereqs: Docker + Docker Compose installed.
2) Clone repo:
```bash
git clone <your-repo-url>
cd mirtech
```
3) Configure env:
```bash
cp .env.example .env
# adjust secrets/ports as needed
```
4) Run the stack:
```bash
docker-compose -f deploy/docker-compose.yml up --build
```
5) Access:
- Frontend: http://localhost:3000
- Backend docs: http://localhost:8000/docs
- Health: http://localhost:8000/health

## Data & Seeding
- Seeder: `python -m app.db.init_db` (auto-run on backend start)
- Generates 100,000 items with Faker (categories, status, country, prices, timestamps).
- Idempotent: skips if count >= target unless `FORCE_SEED=true`.
- Time: ~40-70s locally depending on hardware.

## Architecture Decisions
- **PostgreSQL**: strong indexing plus window functions; asyncpg driver for throughput.
- **Redis**: caches list/detail responses with short TTL (default 60s) to keep p99 under 100ms on warm cache.
- **Pagination**: offset/limit with server-side filters; indexes on status/category/country, created_at, price.
- **Virtualization**: TanStack Table + @tanstack/react-virtual to render only visible rows for smooth scroll with large datasets.
- **Tailwind**: rapid styling with a custom Space Grotesk-driven look; lightweight components without heavy UI kits.
- **Request flow**: React Query keeps client cache fresh; API responses compressed via GZip; CORS configured for frontend origin.

## Performance Techniques
- DB indexes on filter/sort columns and composite filter index.
- Async SQLAlchemy with tuned pool; chunked bulk insert seeding.
- Redis caching on normalized query params and item lookups.
- GZip middleware and lean JSON payloads.
- Virtualized rows plus paginated fetch to avoid DOM bloat; debounced search to limit chatter.

## UI/UX Notes
- Debounced search, dropdown filters (status/category/country), sortable headers, and page-size control.
- Virtualized table rows with sticky header; skeletons during load and retryable error states.
- Detail view card with metadata, back navigation, and responsive grid layout.
- Accessibility: semantic table markup, focusable controls, readable contrast, reduced motion by default.

## Environment
- `.env.example` includes `DATABASE_URL`, `REDIS_URL`, `CORS_ORIGINS`, `CACHE_TTL_SECONDS`, `POSTGRES_*`, `FORCE_SEED`.
- Frontend reads `NEXT_PUBLIC_API_URL` (wired to `http://backend:8000` in Compose).

## Testing Ideas (future)
- Unit tests for `ItemsService` filters/sorting and cache hits.
- Contract tests for `/items` schema and pagination math.
- Frontend component tests for table interactions and query param wiring.

## Running Tests
- Backend unit tests: `pip install -r backend/requirements-dev.txt && pytest backend/tests` (tests set `sys.path` via `backend/tests/conftest.py`)
- These cover pagination clamping and cached responses for the items service. Extend with integration tests against Postgres/Redis as needed.

## Reflection
With more time I would add richer analytics (aggregations, export to CSV), server-driven column visibility, saved filter presets, and column resizing. Observability could be improved via OpenTelemetry spans around DB/cache calls, plus automated load tests in CI to track p95 latency against regressions.
