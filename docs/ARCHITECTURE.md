# Architecture & Design Notes

## System Architecture

```
┌─────────────────┐         ┌─────────────────────┐         ┌──────────────┐
│   React SPA     │  HTTP   │   Rails API Server  │  SQL    │  PostgreSQL  │
│   (Vite)        │◄──────►│   (JSON API)         │◄──────►│  Database    │
│   Port 5173     │         │   Port 3000          │         │              │
└─────────────────┘         └─────────────────────┘         └──────────────┘
```

## Backend (Rails API)

- **Mode**: API-only (`rails new --api`)
- **No scaffold**: All models, controllers, and routes written manually
- **Serialization**: Active Model Serializers for JSON responses
- **Pagination**: Kaminari gem (handles 10k records efficiently)
- **Search**: PostgreSQL ILIKE for text search (no external search engine needed at this scale)
- **CORS**: rack-cors gem for cross-origin requests from React

### API Endpoints

```
GET    /api/v1/employees          # List with pagination, search, filters, sorting
GET    /api/v1/employees/:id      # Show single employee with salary history
PUT    /api/v1/employees/:id      # Update employee (salary, department, etc.)
GET    /api/v1/employees/export   # CSV export with current filters
GET    /api/v1/analytics/summary  # Total payroll, headcount, averages
GET    /api/v1/analytics/by_department  # Breakdown by department
GET    /api/v1/analytics/by_country     # Breakdown by country
GET    /api/v1/analytics/salary_distribution  # Salary range histogram
```

### Key Design Decisions

1. **API versioning (v1)**: Future-proofs without over-engineering
2. **Server-side pagination**: Essential for 10k records — never load all at once
3. **Database-level aggregations**: Analytics queries use SQL aggregations, not Ruby enumeration
4. **Salary revision tracking**: Automatic via model callback on salary change

## Frontend (React + Vite)

- **Routing**: React Router v6
- **HTTP Client**: Axios
- **UI Library**: Ant Design (rich table, forms, charts support)
- **Charts**: Recharts (lightweight, React-native)
- **State**: React hooks + context (no Redux needed for this scope)

### Pages

1. **Dashboard** (`/`) — Analytics overview with charts
2. **Employees** (`/employees`) — Paginated table with search/filter
3. **Employee Detail** (`/employees/:id`) — View & edit with salary history

## Performance Considerations

- Paginated API responses (25 per page default)
- Database indexes on: department, country, email, name
- SQL aggregations for analytics (not loading 10k rows into memory)
- React table virtualization if needed

## Trade-offs

| Decision | Trade-off |
|----------|-----------|
| PostgreSQL over SQLite | Heavier setup, but better for aggregation queries and production readiness |
| No authentication | Faster development, but would be first addition in production |
| Server-side filtering | More API calls, but handles 10k records without browser memory issues |
| Ant Design | Larger bundle, but saves significant development time for data-heavy UI |
