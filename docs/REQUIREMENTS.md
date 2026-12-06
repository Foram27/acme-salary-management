# Salary Management System — Requirements Document

## Goal

Build a web-based salary management platform for ACME Corp's HR team to replace their current Excel-based workflow. The system will serve an organization of 10,000 employees across multiple countries, enabling the HR Manager to view, manage, and analyze employee salary data efficiently.

## User Persona

**HR Manager** — Needs to quickly look up employee compensation data, answer questions about how the organization pays people (e.g., average salary by department or country), and make updates without dealing with spreadsheets.

## Scope & Features

### Core Features (In Scope)

1. **Employee Directory with Salary Data**
   - Paginated, searchable, sortable list of all 10,000 employees
   - Fields: name, email, department, designation, country, base salary, currency
   - Filter by department, country, designation

2. **Individual Employee View & Edit**
   - View full salary details for a single employee
   - Edit salary, department, designation
   - Salary revision history (audit trail)

3. **Salary Analytics Dashboard**
   - Total payroll summary
   - Average salary by department
   - Average salary by country
   - Salary distribution (histogram/ranges)
   - Headcount by department and country
   - Min/Max/Median salary breakdowns

4. **Bulk Import/Export**
   - CSV export of filtered employee data
   - CSV import for bulk salary updates

5. **Search & Filter**
   - Full-text search by employee name or email
   - Multi-filter: department, country, salary range

### Data Model

| Field          | Type     | Description                        |
|----------------|----------|------------------------------------|
| id             | integer  | Primary key                        |
| first_name     | string   | Employee first name                |
| last_name      | string   | Employee last name                 |
| email          | string   | Unique employee email              |
| department     | string   | Engineering, Sales, HR, etc.       |
| designation    | string   | Job title / level                  |
| country        | string   | Country of employment              |
| base_salary    | decimal  | Annual base salary                 |
| currency       | string   | Currency code (USD, EUR, INR, etc.)|
| date_of_joining| date     | When the employee joined           |
| created_at     | datetime | Record creation timestamp          |
| updated_at     | datetime | Record update timestamp            |

**Salary Revisions Table**

| Field       | Type     | Description                     |
|-------------|----------|---------------------------------|
| id          | integer  | Primary key                     |
| employee_id | integer  | Foreign key to employees        |
| old_salary  | decimal  | Previous salary                 |
| new_salary  | decimal  | Updated salary                  |
| reason      | string   | Reason for revision             |
| changed_at  | datetime | When the change was made        |

## Deliberately Out of Scope

| Feature                        | Reasoning                                                                 |
|--------------------------------|---------------------------------------------------------------------------|
| Authentication & Authorization | Not required for the assessment; adds complexity without demonstrating core engineering skills. Would be essential in production. |
| Role-based access control      | Single-user (HR Manager) persona — no multi-role needs for this scope.    |
| Benefits & deductions          | Payroll processing is a separate domain; keeping focus on salary data management and analytics. |
| Tax calculations               | Highly jurisdiction-specific, would require extensive tax rule engines — out of scope for a management/analytics tool. |
| Real-time notifications        | Not needed for a data management tool at this scale.                      |
| Multi-currency conversion      | Salaries stored in local currency; conversion rates change daily and add significant complexity. Display as-is. |
| Employee self-service portal   | Persona is HR Manager only.                                              |

## Technical Decisions

| Decision               | Choice          | Reasoning                                                   |
|------------------------|-----------------|-------------------------------------------------------------|
| Backend framework      | Ruby on Rails   | As per role requirements (ROR position)                     |
| Database               | PostgreSQL      | Production-grade relational DB, strong with aggregations    |
| Frontend framework     | React (Vite)    | Modern, fast dev experience, component ecosystem            |
| Component library      | Ant Design      | Rich data table, charts, filters out of the box             |
| Charts                 | Recharts        | React-native charting, works well with Ant Design           |
| Deployment             | Render          | Simple, free tier available, supports Rails + React         |

## Success Criteria

- HR Manager can browse, search, and filter 10,000 employees without performance issues
- Salary analytics answer the question: "How does our org pay people?"
- Edit operations maintain an audit trail
- Page loads under 2 seconds for all views
- Core business logic has meaningful test coverage
