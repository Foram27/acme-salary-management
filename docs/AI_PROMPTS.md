# AI Tools & Prompts Used

## Tool Used
**Claude Code (CLI)** — Anthropic's AI coding assistant

## How AI Was Used

### 1. Requirements Gathering
- Used AI to brainstorm features an HR Manager would need
- AI helped identify what to include vs. exclude from scope
- Validated data model design against real-world salary management needs

### 2. Architecture Planning
- Discussed trade-offs between SQLite vs PostgreSQL
- Evaluated component libraries (Ant Design vs Material UI vs Chakra)
- Decided on API structure and versioning strategy

### 3. Implementation
- Used AI to accelerate boilerplate code (model definitions, migrations)
- AI suggested database indexing strategy for performance
- Collaborated on seed script design for realistic data distribution

### 4. Testing
- AI helped write unit tests for model validations and controller actions
- Used AI to identify edge cases in salary update logic

### 5. Quality Review
- AI reviewed code for security concerns (SQL injection, mass assignment)
- Checked for N+1 query issues
- Validated API response structure consistency

## My Engineering Judgment Applied

While AI accelerated development, I made all architectural decisions:
- Chose to keep scope focused on core salary management + analytics
- Implemented JWT auth with change password for secure access
- Selected PostgreSQL for production-grade aggregation support (median via PERCENTILE_CONT)
- Designed the salary revision audit trail as a separate table for full history
- Chose server-side pagination over client-side for 10k record performance
- Used debounced inputs on salary filters to prevent excessive API calls
- Deployed backend on Render and frontend on Vercel for live demo
