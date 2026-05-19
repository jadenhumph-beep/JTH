import { prisma } from '@/lib/db'
import { format, startOfWeek, endOfWeek } from 'date-fns'
import Link from 'next/link'
import { EntryStatusBadge } from '@/components/ui/status-badge'

export default async function AdminDashboard() {
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
  const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 })

  const [totalEmployees, pendingCount, weekEntries, recentSubmissions] = await Promise.all([
    prisma.employee.count({ where: { employmentStatus: 'ACTIVE' } }),
    prisma.timeEntry.count({ where: { status: 'SUBMITTED' } }),
    prisma.timeEntry.findMany({ where: { workDate: { gte: weekStart, lte: weekEnd } } }),
    prisma.timeEntry.findMany({
      where: { status: 'SUBMITTED' },
      include: { employee: true },
      orderBy: { updatedAt: 'desc' },
      take: 10,
    }),
  ])

  const weekTotalHours = weekEntries.reduce((s, e) => s + (e.totalHours ?? 0), 0)
  const weekOvertimeHours = weekEntries.reduce((s, e) => s + (e.overtimeHours ?? 0), 0)
  const activeThisWeek = new Set(weekEntries.map((e) => e.employeeId)).size

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Workforce Overview</h1>
        <p className="page-subtitle">
          Week of {format(weekStart, 'MMM d')} – {format(weekEnd, 'MMM d, yyyy')}
        </p>
      </div>

      <div className="grid grid-cols-5 gap-4 mb-8">
        <div className="stat-card">
          <p className="stat-label">Active Employees</p>
          <p className="stat-value">{totalEmployees}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Pending Approval</p>
          <p className="stat-value text-yellow-600">{pendingCount}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Hours This Week</p>
          <p className="stat-value">{weekTotalHours.toFixed(1)}h</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Overtime This Week</p>
          <p className="stat-value text-orange-600">{weekOvertimeHours.toFixed(1)}h</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Active This Week</p>
          <p className="stat-value">{activeThisWeek}</p>
        </div>
      </div>

      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h2 className="text-sm font-semibold">Pending Approvals</h2>
          <Link
            href="/admin/timesheets?status=SUBMITTED"
            className="text-xs text-brand-600 hover:underline"
          >
            View all
          </Link>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Date</th>
                <th>Total Hours</th>
                <th>Overtime</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {recentSubmissions.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center text-gray-400 py-8">
                    No pending submissions.
                  </td>
                </tr>
              )}
              {recentSubmissions.map((e) => (
                <tr key={e.id}>
                  <td className="font-medium">
                    {e.employee.firstName} {e.employee.lastName}
                  </td>
                  <td className="text-gray-500">{e.employee.department}</td>
                  <td>{format(e.workDate, 'MMM d, yyyy')}</td>
                  <td>{e.totalHours?.toFixed(2)}h</td>
                  <td
                    className={
                      e.overtimeHours && e.overtimeHours > 0 ? 'text-orange-600' : ''
                    }
                  >
                    {e.overtimeHours && e.overtimeHours > 0
                      ? `${e.overtimeHours.toFixed(2)}h`
                      : '—'}
                  </td>
                  <td>
                    <EntryStatusBadge status={e.status} />
                  </td>
                  <td>
                    <Link
                      href={`/admin/timesheets/${e.id}`}
                      className="text-xs text-brand-600 hover:underline"
                    >
                      Review
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
