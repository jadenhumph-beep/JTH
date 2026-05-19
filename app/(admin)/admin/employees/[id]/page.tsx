import { prisma } from '@/lib/db'
import { notFound } from 'next/navigation'
import { format } from 'date-fns'
import Link from 'next/link'
import { EmploymentStatusBadge, EntryStatusBadge } from '@/components/ui/status-badge'

export default async function EmployeeDetailPage({ params }: { params: { id: string } }) {
  const employee = await prisma.employee.findUnique({
    where: { id: params.id },
    include: {
      timeEntries: { orderBy: { workDate: 'desc' }, take: 20 },
    },
  })

  if (!employee) notFound()

  const totalHours = employee.timeEntries.reduce((s, e) => s + (e.totalHours ?? 0), 0)
  const totalOT = employee.timeEntries.reduce((s, e) => s + (e.overtimeHours ?? 0), 0)

  const infoRows: [string, string][] = [
    ['Code', employee.employeeCode],
    ['Email', employee.email],
    ['Phone', employee.phone ?? '—'],
    ['Manager', employee.managerName ?? '—'],
    ['Pay Type', employee.payType],
    ['Address', employee.address ?? '—'],
    ['Emergency Contact', employee.emergencyContact ?? '—'],
  ]

  return (
    <div>
      <div className="page-header flex items-center justify-between">
        <div>
          <Link
            href="/admin/employees"
            className="text-xs text-brand-600 hover:underline mb-2 inline-block"
          >
            ← Employees
          </Link>
          <h1 className="page-title">
            {employee.firstName} {employee.lastName}
          </h1>
          <p className="page-subtitle">
            {employee.jobTitle} · {employee.department}
          </p>
        </div>
        <EmploymentStatusBadge status={employee.employmentStatus} />
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="stat-card">
          <p className="stat-label">Total Hours (last 20)</p>
          <p className="stat-value">{totalHours.toFixed(1)}h</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Overtime Hours</p>
          <p className="stat-value text-orange-600">{totalOT.toFixed(1)}h</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Hire Date</p>
          <p className="stat-value text-base">{format(employee.hireDate, 'MMM d, yyyy')}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="card">
          <div className="card-header">
            <h2 className="text-sm font-semibold">Employment Info</h2>
          </div>
          <div className="card-body space-y-3">
            {infoRows.map(([label, value]) => (
              <div key={label} className="flex gap-3">
                <span className="text-xs text-gray-500 w-36 shrink-0 pt-0.5">{label}</span>
                <span className="text-sm">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="text-sm font-semibold">Recent Time Entries</h2>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Clock In</th>
                <th>Clock Out</th>
                <th>Total</th>
                <th>OT</th>
                <th>Project</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {employee.timeEntries.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center text-gray-400 py-8">
                    No time entries.
                  </td>
                </tr>
              )}
              {employee.timeEntries.map((e) => (
                <tr key={e.id}>
                  <td>{format(e.workDate, 'EEE, MMM d yyyy')}</td>
                  <td>{e.clockIn ? format(e.clockIn, 'h:mm a') : '—'}</td>
                  <td>{e.clockOut ? format(e.clockOut, 'h:mm a') : '—'}</td>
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
                  <td className="text-gray-500">{e.projectCode ?? '—'}</td>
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
