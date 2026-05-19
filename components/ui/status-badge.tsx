import { EntryStatus, EmploymentStatus } from '@prisma/client'

const entryStatusConfig: Record<EntryStatus, { label: string; className: string }> = {
  DRAFT: { label: 'Draft', className: 'bg-gray-100 text-gray-600' },
  SUBMITTED: { label: 'Pending', className: 'bg-yellow-100 text-yellow-700' },
  APPROVED: { label: 'Approved', className: 'bg-green-100 text-green-700' },
  REJECTED: { label: 'Rejected', className: 'bg-red-100 text-red-700' },
}

const employmentStatusConfig: Record<EmploymentStatus, { label: string; className: string }> = {
  ACTIVE: { label: 'Active', className: 'bg-green-100 text-green-700' },
  INACTIVE: { label: 'Inactive', className: 'bg-gray-100 text-gray-600' },
  ON_LEAVE: { label: 'On Leave', className: 'bg-blue-100 text-blue-700' },
  TERMINATED: { label: 'Terminated', className: 'bg-red-100 text-red-700' },
}

export function EntryStatusBadge({ status }: { status: EntryStatus }) {
  const cfg = entryStatusConfig[status]
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${cfg.className}`}>
      {cfg.label}
    </span>
  )
}

export function EmploymentStatusBadge({ status }: { status: EmploymentStatus }) {
  const cfg = employmentStatusConfig[status]
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${cfg.className}`}>
      {cfg.label}
    </span>
  )
}
