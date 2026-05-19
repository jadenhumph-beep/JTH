import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { format, startOfWeek, endOfWeek } from 'date-fns'
import Link from 'next/link'
import { EntryStatusBadge } from '@/components/ui/status-badge'

export default async function EmployeeDashboard() {
  const session = await getServerSession(authOptions)
  const employeeId = (session?.user as any)?.employeeId

  const employee = await prisma.employee.findUnique({ where: { id: employeeId } })

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
  const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 })

  const thisWeekEntries = await prisma.timeEntry.findMany({
    where: { employeeId, workDate: { gte: weekStart, lte: weekEnd } },
    orderBy: { workDate: 'desc' },
  })

  const recentEntries = await prisma.timeEntry.findMany({
    where: { employeeId },
    orderBy: { workDate: 'desc' },
    take: 10,
  })

  const weekTotalHours = thisWeekEntries.reduce((sum, e) => sum + (e.totalHours ?? 0), 0)
  const weekOvertimeHours = thisWeekEntries.reduce((sum, e) => sum + (e.overtimeHours ?? 0), 0)
  const pendingCount = recentEntries.filter((e) => e.status === 'SUBMITTED').length

  return (
    <div>
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">Welcome back, {employee?.firstName}</h1>
          <p className="page-subtitle">
            Week of {format(weekStart, 'MMM d')} – {format(weekEnd, 'MMM d, yyyy')}
          </p>
        </div>
        <Link href="/timesheets/new" className="btn-primary">
          + New Entry
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="stat-card">
          <p className="stat-label">This Week</p>
          <p className="stat-value">{weekTotalHours.toFixed(1)}h</p>
          <p className="text-xs text-gray-400 mt-1">total hours</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Overtime</p>
          <p className="stat-value text-orange-600">{weekOvertimeHours.toFixed(1)}h</p>
          <p className="text-xs text-gray-400 mt-1">this week</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Pending Review</p>
          <p className="stat-value text-yellow-600">{pendingCount}</p>
          <p className="text-xs text-gray-400 mt-1">entries awaiting approval</p>
        </div>
      </div>

      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-700">Recent Time Entries</h2>
          <Link href="/timesheets" className="text-xs text-brand-600 hover:underline">
            View all
          </Link>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Clock In</th>
                <th>Clock Out</th>
                <th>Total Hours</th>
                <th>Category</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentEntries.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-gray-400 py-8">
                    No time entries yet.
                  </td>
                </tr>
              )}
              {recentEntries.map((entry) => (
                <tr key={entry.id}>
                  <td className="font-medium">{format(entry.workDate, 'EEE, MMM d')}</td>
                  <td>{entry.clockIn ? format(entry.clockIn, 'h:mm a') : '—'}</td>
                  <td>{entry.clockOut ? format(entry.clockOut, 'h:mm a') : '—'}</td>
                  <td>
                    {entry.totalHours != null ? `${entry.totalHours.toFixed(2)}h` : '—'}
                  </td>
                  <td className="text-gray-500">{entry.taskCategory || '—'}</td>
                  <td>
                    <EntryStatusBadge status={entry.status} />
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
