import { prisma } from '@/lib/db'
import { format } from 'date-fns'
import Link from 'next/link'
import { EmploymentStatusBadge } from '@/components/ui/status-badge'

type SearchParams = { department?: string; status?: string; q?: string }

export default async function AdminEmployeesPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const { department, status, q } = searchParams

  const where: any = {}
  if (department) where.department = department
  if (status) where.employmentStatus = status
  if (q) {
    where.OR = [
      { firstName: { contains: q, mode: 'insensitive' } },
      { lastName: { contains: q, mode: 'insensitive' } },
      { email: { contains: q, mode: 'insensitive' } },
      { employeeCode: { contains: q, mode: 'insensitive' } },
    ]
  }

  const [employees, departments] = await Promise.all([
    prisma.employee.findMany({
      where,
      orderBy: [{ department: 'asc' }, { lastName: 'asc' }],
    }),
    prisma.employee.groupBy({ by: ['department'] }),
  ])

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Employee Directory</h1>
        <p className="page-subtitle">
          {employees.length} employee{employees.length !== 1 ? 's' : ''}
        </p>
      </div>

      <form method="GET" className="flex gap-3 mb-6">
        <input
          name="q"
          type="text"
          defaultValue={q}
          placeholder="Search name or code…"
          className="form-input w-64"
        />
        <select name="department" defaultValue={department} className="form-select w-48">
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d.department} value={d.department}>
              {d.department}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={status} className="form-select w-40">
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
          <option value="ON_LEAVE">On Leave</option>
          <option value="TERMINATED">Terminated</option>
        </select>
        <button type="submit" className="btn-secondary">
          Filter
        </button>
        <Link href="/admin/employees" className="btn-secondary">
          Clear
        </Link>
      </form>

      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Department</th>
                <th>Title</th>
                <th>Manager</th>
                <th>Hire Date</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {employees.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center text-gray-400 py-8">
                    No employees match the current filters.
                  </td>
                </tr>
              )}
              {employees.map((e) => (
                <tr key={e.id}>
                  <td className="font-mono text-xs text-gray-500">{e.employeeCode}</td>
                  <td className="font-medium">
                    {e.firstName} {e.lastName}
                  </td>
                  <td>{e.department}</td>
                  <td className="text-gray-600">{e.jobTitle}</td>
                  <td className="text-gray-500">{e.managerName ?? '—'}</td>
                  <td className="text-gray-500">{format(e.hireDate, 'MMM d, yyyy')}</td>
                  <td>
                    <EmploymentStatusBadge status={e.employmentStatus} />
                  </td>
                  <td>
                    <Link
                      href={`/admin/employees/${e.id}`}
                      className="text-xs text-brand-600 hover:underline"
                    >
                      View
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
