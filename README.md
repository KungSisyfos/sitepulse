# SitePulse

A light weight REST-API and background service for uptime and preformance surveillance, built in TypeScript, Node.js Express and PostgreSQL.

## Features

- **Register and list sites** (`POST /api/monitors`, `GET /api/monitors`) with input validation using Zod and duplication protection for PostgreSQL (`409 Conflict`).
- **Automatic background check** that pings active URLs at intervals, measures response time in milliseconds and logs HTTP status as well as network errors.
- **24 hour statistics** (`GET /api/monitors/:id/stats`) calculated directly in SQL using aggreagtion for uptime percentage and average response time
- **Unit testing** using Vitest and a mocked `fetch` to verify status codes and network errors.

## Getting started

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Create database and run schema:**

   ```bash
   createdb sitepulse
   psql -d sitepulse -f schema.sql
   ```

3. **Configure environment variables:**
   Create a `.env` file in root folder:

   ```env
   PORT=3000
   DATABASE_URL=postgresql://postgres:password@localhost:5432/sitepulse
   ```

4. **Start dev server & run tests:**
   ```bash
   npm run dev
   npm test
   ```
