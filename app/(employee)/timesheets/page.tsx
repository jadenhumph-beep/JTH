import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { format } from 'date-fns'
import Link from 'next/link'
import { EntryStatusBadge } from '@/components/ui/status-badge'

export default async function TimesheetsPage() {
  const session = await getServerSession(authOptions)
  const employeeId = (session?.user as any)?.employeeId

  const entries = await prisma.timeEntry.findMany({
    where: { employeeId },
    orderBy: { workDate: 'desc' },
    take: 50,
  })

  return (
    <div>
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">My Timesheets</h1>
          <p className="page-subtitle">All time entries — most recent first</p>
        </div>
        <Link href="/timesheets/new" className="btn-primary">
          + New Entry
        </Link>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Clock In</th>
                <th>Clock Out</th>
                <th>Break</th>
                <th>Total Hours</th>
                <th>Regular</th>
                <th>Overtime</th>
                <th>Project</th>
                <th>Category</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {entries.length === 0 && (
                <tr>
                  <td colSpan={10} className="text-center text-gray-400 py-8">
                    No entries yet.{' '}
                    <Link href="/timesheets/new" className="text-brand-600 underline">
                      Create your first entry.
                    </Link>
                  </td>
                </tr>
              )}
              {entries.map((e) => (
                <tr key={e.id}>
                  <td className="font-medium">{format(e.workDate, 'EEE, MMM d yyyy')}</td>
                  <td>{e.clockIn ? format(e.clockIn, 'h:mm a') : '—'}</td>
                  <td>{e.clockOut ? format(e.clockOut, 'h:mm a') : '—'}</td>
                  <td>{e.breakMinutes > 0 ? `${e.breakMinutes}m` : '—'}</td>
                  <td className="font-medium">
                    {e.totalHours != null ? `${e.totalHours.toFixed(2)}h` : '—'}
                  </td>
                  <td>{e.regularHours != null ? `${e.regularHours.toFixed(2)}h` : '—'}</td>
                  <td
                    className={
                      e.overtimeHours && e.overtimeHours > 0
                        ? 'text-orange-600 font-medium'
                        : ''
                    }
                  >
                    {e.overtimeHours != null && e.overtimeHours > 0
                      ? `${e.overtimeHours.toFixed(2)}h`
                      : '—'}
                  </td>
                  <td className="text-gray-500">{e.projectCode || '—'}</td>
                  <td className="text-gray-500">{e.taskCategory || '—'}</td>
                  <td>
                    <EntryStatusBadge status={e.status} />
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
