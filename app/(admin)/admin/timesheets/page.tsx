import { prisma } from '@/lib/db'
import { format } from 'date-fns'
import Link from 'next/link'
import { EntryStatusBadge } from '@/components/ui/status-badge'

type SearchParams = {
  status?: string
  employeeId?: string
  department?: string
  dateFrom?: string
  dateTo?: string
}

export default async function AdminTimesheetsPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const { status, employeeId, department, dateFrom, dateTo } = searchParams

  const where: any = {}
  if (status && status !== 'all') where.status = status
  if (employeeId) where.employeeId = employeeId
  if (department) where.employee = { department }
  if (dateFrom || dateTo) {
    where.workDate = {}
    if (dateFrom) where.workDate.gte = new Date(dateFrom)
    if (dateTo) where.workDate.lte = new Date(dateTo)
  }

  const [entries, employees, departments] = await Promise.all([
    prisma.timeEntry.findMany({
      where,
      include: { employee: true },
      orderBy: { workDate: 'desc' },
      take: 100,
    }),
    prisma.employee.findMany({
      orderBy: { lastName: 'asc' },
      select: { id: true, firstName: true, lastName: true },
    }),
    prisma.employee.groupBy({ by: ['department'] }),
  ])

  const totalHours = entries.reduce((s, e) => s + (e.totalHours ?? 0), 0)
  const totalOT = entries.reduce((s, e) => s + (e.overtimeHours ?? 0), 0)

  return (
    <div>
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">Timesheet Review</h1>
          <p className="page-subtitle">
            {entries.length} entries · {totalHours.toFixed(1)}h total · {totalOT.toFixed(1)}h OT
          </p>
        </div>
      </div>

      <form method="GET" className="flex flex-wrap gap-3 mb-6">
        <select
          name="status"
          defaultValue={status ?? 'SUBMITTED'}
          className="form-select w-36"
        >
          <option value="all">All Statuses</option>
          <option value="SUBMITTED">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="DRAFT">Draft</option>
        </select>
        <select name="employeeId" defaultValue={employeeId} className="form-select w-48">
          <option value="">All Employees</option>
          {employees.map((e) => (
            <option key={e.id} value={e.id}>
              {e.firstName} {e.lastName}
            </option>
          ))}
        </select>
        <select name="department" defaultValue={department} className="form-select w-44">
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d.department} value={d.department}>
              {d.department}
            </option>
          ))}
        </select>
        <input
          name="dateFrom"
          type="date"
          defaultValue={dateFrom}
          className="form-input w-36"
        />
        <input
          name="dateTo"
          type="date"
          defaultValue={dateTo}
          className="form-input w-36"
        />
        <button type="submit" className="btn-secondary">
          Apply
        </button>
        <Link href="/admin/timesheets" className="btn-secondary">
          Clear
        </Link>
      </form>

      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Dept</th>
                <th>Date</th>
                <th>Clock In</th>
                <th>Clock Out</th>
                <th>Break</th>
                <th>Total</th>
                <th>OT</th>
                <th>Project</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {entries.length === 0 && (
                <tr>
                  <td colSpan={11} className="text-center text-gray-400 py-8">
                    No entries match the current filters.
                  </td>
                </tr>
              )}
              {entries.map((e) => (
                <tr key={e.id}>
                  <td className="font-medium">
                    {e.employee.firstName} {e.employee.lastName}
                  </td>
                  <td className="text-gray-500">{e.employee.department}</td>
                  <td>{format(e.workDate, 'MMM d, yyyy')}</td>
                  <td>{e.clockIn ? format(e.clockIn, 'h:mm a') : '—'}</td>
                  <td>{e.clockOut ? format(e.clockOut, 'h:mm a') : '—'}</td>
                  <td>{e.breakMinutes > 0 ? `${e.breakMinutes}m` : '—'}</td>
                  <td className="font-medium">{e.totalHours?.toFixed(2)}h</td>
                  <td
                    className={
                      e.overtimeHours && e.overtimeHours > 0 ? 'text-orange-600' : ''
                    }
                  >
                    {e.overtimeHours && e.overtimeHours > 0
                      ? `${e.overtimeHours.toFixed(2)}h`
                      : '—'}
                  </td>
                  <td className="text-gray-500">{e.projectCode ?? '—'}</td>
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
