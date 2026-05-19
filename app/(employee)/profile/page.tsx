import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { format } from 'date-fns'
import ProfileEditForm from '@/components/profile-edit-form'

export default async function ProfilePage() {
  const session = await getServerSession(authOptions)
  const employeeId = (session?.user as any)?.employeeId

  const employee = await prisma.employee.findUnique({ where: { id: employeeId } })
  if (!employee) return <p className="p-8 text-gray-500">Employee record not found.</p>

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Employment information and contact details</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h2 className="text-sm font-semibold">Employment Info</h2>
          </div>
          <div className="card-body space-y-3">
            <InfoRow label="Employee ID" value={employee.employeeCode} />
            <InfoRow label="Name" value={`${employee.firstName} ${employee.lastName}`} />
            <InfoRow label="Email" value={employee.email} />
            <InfoRow label="Department" value={employee.department} />
            <InfoRow label="Job Title" value={employee.jobTitle} />
            <InfoRow label="Manager" value={employee.managerName ?? '—'} />
            <InfoRow label="Status" value={employee.employmentStatus} />
            <InfoRow label="Hire Date" value={format(employee.hireDate, 'MMMM d, yyyy')} />
            <InfoRow label="Pay Type" value={employee.payType} />
          </div>
        </div>

        <ProfileEditForm
          employeeId={employee.id}
          phone={employee.phone ?? ''}
          address={employee.address ?? ''}
          emergencyContact={employee.emergencyContact ?? ''}
        />
      </div>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <span className="text-xs text-gray-500 w-32 shrink-0 pt-0.5">{label}</span>
      <span className="text-sm text-gray-900">{value}</span>
    </div>
  )
}
