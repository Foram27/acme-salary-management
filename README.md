# ACME Salary Management System

A web-based salary management platform for ACME Corp's HR team, replacing Excel-based workflows for managing 10,000 employees across multiple countries.

## Tech Stack

- **Backend:** Ruby on Rails 8.1 (API mode), PostgreSQL
- **Frontend:** React 19 (Vite), Ant Design, Recharts
- **Auth:** JWT-based authentication
- **Testing:** RSpec (backend), Vitest (frontend)

## Live Demo

- **Frontend:** https://acme-salary-management-dusky.vercel.app
- **Backend API:** https://acme-salary-api-b6rm.onrender.com
- **Login:** `hr@acme.com` / `password123`

> Note: Render free tier spins down after inactivity. First request may take ~50 seconds.

## Features

- JWT-secured authentication (login/register)
- Employee directory with search, filter, sort, and pagination (10k records)
- Salary analytics dashboard with interactive charts
- Department & country filters that update all dashboard stats
- Top 5 highest-paid employees widget
- Salary revision history with audit trail
- CSV export with active filters
- Add/edit/delete employee records
- Change password with current password verification
- Fully responsive UI (mobile, tablet, desktop)

## Getting Started

### Prerequisites

- Ruby 3.2+
- Rails 8.1+
- PostgreSQL 14+
- Node.js 18+

### Backend Setup

```bash
cd backend
bundle install
rails db:create db:migrate db:seed
rails server
```

The seed script creates 10,000 employees across 11 countries and 10 departments, plus a default HR user.

**Default login:** `hr@acme.com` / `password123`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Running Tests

### Backend (78 tests)

```bash
cd backend
bundle exec rspec
```

### Frontend (19 tests)

```bash
cd frontend
npx vitest run
```

## API Endpoints

All endpoints (except auth) require `Authorization: Bearer <token>` header.

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login, returns JWT |
| GET | `/api/v1/auth/me` | Current user info |
| GET | `/api/v1/employees` | List employees (paginated, filterable) |
| GET | `/api/v1/employees/:id` | Employee detail with salary history |
| POST | `/api/v1/employees` | Create employee |
| PUT | `/api/v1/employees/:id` | Update employee |
| DELETE | `/api/v1/employees/:id` | Delete employee |
| GET | `/api/v1/employees/export` | CSV export |
| GET | `/api/v1/analytics/summary` | Org-wide salary stats |
| GET | `/api/v1/analytics/by_department` | Breakdown by department |
| GET | `/api/v1/analytics/by_country` | Breakdown by country |
| GET | `/api/v1/analytics/salary_distribution` | Salary range histogram |

## Project Structure

```
acme-salary-management/
├── docs/                    # Requirements, architecture, AI prompts
├── backend/                 # Rails API
│   ├── app/
│   │   ├── controllers/api/v1/   # Versioned API controllers
│   │   ├── models/               # ActiveRecord models
│   │   └── services/             # ApiResponseService, JwtAuthService
│   ├── db/
│   │   ├── migrate/              # Database migrations
│   │   └── seeds.rb              # 10k employee seed script
│   └── spec/                     # RSpec tests
├── frontend/                # React SPA
│   ├── src/
│   │   ├── components/           # Layout, ProtectedRoute
│   │   ├── context/              # AuthContext
│   │   ├── pages/                # Dashboard, Employees, Detail
│   │   ├── services/             # API client with interceptors
│   │   └── test/                 # Vitest tests
│   └── package.json
└── README.md
```

## Design Decisions

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for detailed architecture notes and trade-offs.
See [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) for scope decisions and what was deliberately excluded.
See [docs/AI_PROMPTS.md](docs/AI_PROMPTS.md) for how AI tools were used in development.
