# JTH Workforce

A production-ready employee management and time-tracking web application.

## Project Overview

JTH Workforce enables employees to log their working hours with clock-in/clock-out times, submit entries for approval, and view their schedules. Administrators can review and approve/reject time entries, browse the employee directory, and export data to CSV for payroll preparation and KPI analysis.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 App Router (TypeScript) |
| ORM | Prisma |
| Database | PostgreSQL |
| Auth | NextAuth.js v4 (JWT, Credentials provider) |
| Styling | Tailwind CSS |
| Password hashing | bcryptjs |
| Validation | Zod |
| Date math | date-fns |
| Runtime | Node.js 20+ |

## Local Setup

### Prerequisites

- Node.js 20+
- PostgreSQL 14+ (local or remote)
- npm or pnpm

### Steps

1. **Clone the repository**

   ```bash
   git clone <repo-url>
   cd jth
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set your values (see Environment Variables table below).

4. **Run database migrations**

   ```bash
   npm run db:migrate
   ```

   This applies all Prisma migrations and generates the Prisma client.

5. **Seed the database (development only)**

   ```bash
   npm run db:seed
   ```

   This creates three users: one admin and two employees with sample data.

6. **Start the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser. You will be redirected to `/login`.

## Environment Variables

| Variable | Description | Example |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/jth_dev` |
| `NEXTAUTH_SECRET` | JWT signing secret (generate with `openssl rand -base64 32`) | `abc123...` |
| `NEXTAUTH_URL` | Full URL of the app (required in production) | `https://jth.yourdomain.com` |

### Generating a secret

```bash
openssl rand -base64 32
```

## Default Dev Credentials

> **WARNING: DEV ONLY — change all passwords before deploying to production.**

| Role | Email | Password |
|---|---|---|
| Admin | `admin@jth.dev` | `Admin1234!` |
| Employee | `jane.smith@jth.dev` | `Employee1234!` |
| Employee | `carlos.reyes@jth.dev` | `Employee1234!` |

## Application Routes

### Employee Routes

| Path | Description |
|---|---|
| `/dashboard` | Weekly hours summary + recent entries |
| `/timesheets` | Full list of own time entries |
| `/timesheets/new` | Create a new time entry (draft or submit) |
| `/schedule` | Read-only 2-week schedule view |
| `/profile` | View employment info + edit phone/address/emergency contact |

### Admin Routes

| Path | Description |
|---|---|
| `/admin` | Workforce overview + pending approvals queue |
| `/admin/employees` | Employee directory with search and filter |
| `/admin/employees/[id]` | Employee detail view with recent time entries |
| `/admin/timesheets` | Full timesheet review queue with filters |
| `/admin/timesheets/[id]` | Single entry review with approve/reject buttons |
| `/admin/export` | CSV export with date/department/status filters |

## How to Export CSVs

1. Sign in as an admin.
2. Navigate to **Export** in the sidebar.
3. Set optional filters: date range, department, entry status.
4. Click **Download Detailed CSV** for one-row-per-entry data or **Download Summary CSV** for one-row-per-employee-per-week aggregated data.
5. The file downloads immediately as `jth_detailed_YYYY-MM-DD.csv` or `jth_summary_YYYY-MM-DD.csv`.

## KPI Analysis Tips

Load the Summary CSV into a spreadsheet tool (Excel, Google Sheets, Tableau, etc.):

- **Overtime rate**: `overtime_hours / total_hours` per employee per week
- **Attendance**: `days_worked / 5` (or `/7` if weekends are worked)
- **Approval backlog**: Filter `pending_entries > 0` sorted by date
- **Department overtime heat-map**: Pivot by `department` x `period_start`, values = `overtime_hours`
- **Employee trend**: Filter to one employee, sort by `period_start`, chart `total_hours` over time

Load the Detailed CSV for:
- Per-project hour allocation (pivot by `project_code`)
- Task category breakdown (pivot by `task_category`)
- Audit trail of approval timing (`approved_at - work_date` = approval lag)

## Deployment to Railway / Render

### Railway

1. Create a new project and connect your GitHub repository.
2. Add a **PostgreSQL** service in the same project.
3. Set environment variables in the Railway dashboard:
   - `DATABASE_URL` — copy from the PostgreSQL service's connection string
   - `NEXTAUTH_SECRET` — generate with `openssl rand -base64 32`
   - `NEXTAUTH_URL` — set to your Railway app URL (e.g. `https://jth.up.railway.app`)
4. In the service settings, set the **Start command**: `npm run start`
5. In the service settings, set the **Build command**: `npm run build && prisma generate && prisma migrate deploy`
6. Deploy. Railway will run migrations automatically on each deploy.
7. After first deploy, run seed if desired: `railway run npm run db:seed`

### Render

1. Create a new **Web Service** and connect your GitHub repository.
2. Create a **PostgreSQL** database in the same Render project.
3. Set environment variables in the Render dashboard (same as above).
4. Set **Build Command**: `npm install && npx prisma generate && npx prisma migrate deploy && npm run build`
5. Set **Start Command**: `npm run start`
6. Deploy.

### Important Production Checklist

- [ ] Replace all dev passwords with strong random passwords
- [ ] Set `NEXTAUTH_SECRET` to a cryptographically random value
- [ ] Ensure `NEXTAUTH_URL` matches the production domain exactly (no trailing slash)
- [ ] Enable SSL on the PostgreSQL connection (`?sslmode=require` in `DATABASE_URL`)
- [ ] Review the overtime configuration via `OvertimeConfig` table

## Architecture Overview

```
app/
├── (auth)/          — Public login page (no auth required)
├── (employee)/      — Protected employee routes (role: EMPLOYEE)
│   ├── dashboard/
│   ├── timesheets/
│   ├── schedule/
│   └── profile/
├── (admin)/         — Protected admin routes (role: ADMIN)
│   └── admin/
│       ├── employees/
│       ├── timesheets/
│       └── export/
└── api/             — REST API routes
    ├── auth/        — NextAuth.js handler
    ├── timesheets/  — Create entries, approve/reject
    ├── employees/   — Profile update
    └── export/      — CSV generation

lib/
├── auth.ts          — NextAuth configuration
├── db.ts            — Prisma client singleton
├── overtime.ts      — Configurable overtime calculation
├── csv-export.ts    — CSV generation (detailed + summary)
└── validations.ts   — Zod schemas

prisma/
├── schema.prisma    — Database models
└── seed.ts          — Development seed data
```

### Data flow for time entry submission

1. Employee fills form at `/timesheets/new`
2. `POST /api/timesheets` validates input with Zod
3. Pulls weekly regular hours from DB for overtime calculation
4. Reads `OvertimeConfig` from DB for thresholds
5. Calculates `regularHours` and `overtimeHours`
6. Saves `TimeEntry` with status `DRAFT` or `SUBMITTED`
7. Admin sees entry in `/admin/timesheets`
8. Admin clicks Review → `POST /api/timesheets/[id]/approve` or `/reject`
9. Entry status updates to `APPROVED` or `REJECTED`
