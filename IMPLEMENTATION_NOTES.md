# Implementation Notes

## Assumptions Made

### Authentication & Authorization

- Email + password authentication only. No OAuth, SSO, or magic links in v1.
- Two roles: `ADMIN` and `EMPLOYEE`. No granular RBAC (e.g., manager role) in v1.
- Admins are full-access: they can see all employees and all time entries.
- Employees can only see and create their own time entries.
- Session is JWT-based (not database sessions) for stateless horizontal scaling on Railway/Render.

### Time Entry Model

- A single time entry represents one work shift (clock-in to clock-out on a single calendar date).
- Multi-day shifts (e.g., overnight) are not supported. The work date is set to the clock-in date and clock-out must be on the same day. This is a known limitation.
- Break time is subtracted from total hours. The system does not track individual break start/end times, only total break minutes.
- Employees submit entries for admin approval. There is no auto-approval path.
- Draft entries are saved but not visible in the admin approval queue (only SUBMITTED entries appear there).

### Overtime Calculation

- **Overtime rules are fully configurable** via the `OvertimeConfig` database table. There are no hardcoded overtime rules.
- Two thresholds are configurable:
  - `dailyOvertimeHours` (default: 8.0h) — hours beyond which daily overtime applies
  - `weeklyOvertimeHours` (default: 44.0h) — weekly regular-hour cap beyond which weekly overtime applies
- Both daily and weekly overtime are calculated and the employee receives the higher of the two (not additive).
- Week starts on Monday.
- **Provincial or state labor law compliance is NOT implemented.** Jurisdictions have different overtime rules (e.g., BC: 8h/day and 40h/week with double time after 12h/day). An administrator must configure `OvertimeConfig` to match their jurisdiction's rules.

### What is NOT Implemented (v1)

- **Payroll processing**: The system calculates regular vs. overtime hours but does not compute dollar amounts, tax withholding, deductions, or integrate with any payroll provider (e.g., ADP, Payworks, Ceridian).
- **Provincial/state labor law compliance**: No automatic rule changes based on employee location. Administrators must configure overtime thresholds manually.
- **Schedule management UI for admins**: Admins cannot create or edit employee schedules through the web UI in v1. Schedules must be inserted directly into the database. A schedule management UI is a recommended next step.
- **Mobile clock-in**: No native mobile app, no geolocation tracking, no NFC/QR code check-in.
- **Push notifications**: No email or SMS notifications when entries are submitted, approved, or rejected.
- **In-app charts/analytics**: KPI analysis is export-only (CSV). No charts, graphs, or dashboards are rendered in the app.
- **Audit log**: Changes to time entries do not produce an immutable audit trail beyond `createdAt`/`updatedAt` timestamps.
- **Multi-tenant**: The application is single-tenant. All data is shared within one database instance.
- **Employee creation UI**: New employees must currently be created by inserting records directly into the database (or via seed). An admin UI for creating employees is a recommended next step.
- **Password reset**: No forgot-password flow or email-based reset in v1.

## Overtime Logic Detail

The `calculateHours` function in `lib/overtime.ts` works as follows:

1. Compute raw hours: `(clockOut - clockIn) / 3600 - breakMinutes / 60`
2. Check daily overtime: `max(0, totalHours - dailyOvertimeHours)` is daily OT; the remainder is daily regular.
3. Check weekly overtime: compare daily regular hours against remaining weekly regular capacity (`weeklyOvertimeHours - weeklyRegularHoursBefore`). If capacity is exceeded, the excess becomes weekly OT.
4. Final `overtimeHours` = daily OT + weekly OT (but daily regular is not double-counted).

Weekly context (hours worked earlier in the same week) is passed in from the API route, which queries previously saved entries for the same employee in the same week.

## Unresolved Questions

### Can rejected entries be re-submitted?

Currently, `REJECTED` entries remain in rejected state permanently. Employees cannot edit or re-submit them. Options for v2:
- Allow employees to edit and re-submit a rejected entry (would require a PATCH endpoint and re-validation)
- Allow admins to change a rejected entry back to SUBMITTED for re-review
- Implement a comments/notes field for rejection reasons

### Should draft entries expire?

Draft entries currently persist indefinitely. Consider adding a `draftExpiresAt` field or a background job to clean up stale drafts.

### What happens when an employee's weekly schedule overlaps a timezone boundary?

The current implementation uses server-side UTC timestamps. All `format()` calls in the UI use the local time of the server. In a multi-timezone organization, `clockIn` and `clockOut` times should store the employee's local timezone offset. This is not handled in v1.

## Recommended Next Steps

### High Priority

1. **Employee creation UI** (`/admin/employees/new`) — form for creating a new user + employee record
2. **Admin schedule management** (`/admin/schedules`) — CRUD UI for shift schedules
3. **Email notifications** — Notify employees when entries are approved/rejected; notify admins when new entries are submitted
4. **Password reset flow** — Email-based forgot-password with secure token

### Medium Priority

5. **Rejected entry re-submission** — Allow employees to edit and resubmit rejected entries
6. **Overtime config UI** (`/admin/settings/overtime`) — Form to update `OvertimeConfig` without direct DB access
7. **Employee status management** — Admin UI to change employment status (active → on leave → terminated)
8. **Pagination** — Time entry lists are currently capped at 50–100 rows; add cursor-based pagination for larger datasets
9. **Audit log** — Immutable log of all status changes and approvals

### Lower Priority

10. **Report period views** — Pay-period view (bi-weekly) instead of weekly view
11. **Bulk approval** — Approve/reject multiple entries at once from the queue
12. **Export scheduling** — Automated recurring CSV export sent to email
13. **Mobile responsive improvements** — The current UI is desktop-first; improve mobile layouts

## Database Notes

- `OvertimeConfig` has a single record with `id = 'default'`. Future versions could support per-department or per-employee configurations.
- `TimeEntry.workDate` is stored as a `DATE` type (no time component). `clockIn` and `clockOut` are full timestamps.
- The `approvedBy` field stores a display name string, not a foreign key to `User`. This is intentional for simplicity — if the admin user is later deleted, the audit record is preserved.
- Cascading deletes are configured: deleting a `User` cascades to `Employee`, which cascades to `TimeEntry` and `Schedule`.

## Security Notes

- Passwords are hashed with bcrypt (cost factor 12).
- All API routes check session before processing.
- Employees can only access their own data — the API validates `employeeId` from the JWT token, not from the request body.
- Admin-only routes return `403 Forbidden` for non-admin sessions.
- Input validation uses Zod schemas for all POST/PATCH endpoints.
- CSV export is admin-only and streams directly from the database — no temporary files are written to disk.
