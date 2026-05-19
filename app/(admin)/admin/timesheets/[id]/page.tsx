import { prisma } from '@/lib/db'
import { notFound } from 'next/navigation'
import { format } from 'date-fns'
import Link from 'next/link'
import { EntryStatusBadge } from '@/components/ui/status-badge'
import ApprovalButtons from '@/components/approval-buttons'

export default async function TimesheetDetailPage({ params }: { params: { id: string } }) {
  const entry = await prisma.timeEntry.findUnique({
    where: { id: params.id },
    include: { employee: true },
  })

  if (!entry) notFound()

  const detailRows: [string, string][] = [
    ['Clock In', entry.clockIn ? format(entry.clockIn, 'h:mm a') : '—'],
    ['Clock Out', entry.clockOut ? format(entry.clockOut, 'h:mm a') : '—'],
    ['Break', entry.breakMinutes > 0 ? `${entry.breakMinutes} minutes` : 'None'],
    [
      'Total Hours',
      entry.totalHours != null ? `${entry.totalHours.toFixed(2)}h` : '—',
    ],
    [
      'Regular Hours',
      entry.regularHours != null ? `${entry.regularHours.toFixed(2)}h` : '—',
    ],
    [
      'Overtime Hours',
      entry.overtimeHours != null && entry.overtimeHours > 0
        ? `${entry.overtimeHours.toFixed(2)}h`
        : '—',
    ],
    ['Project Code', entry.projectCode ?? '—'],
    ['Task Category', entry.taskCategory ?? '—'],
  ]

  return (
    <div>
      <div className="page-header flex items-center justify-between">
        <div>
          <Link
            href="/admin/timesheets"
            className="text-xs text-brand-600 hover:underline mb-2 inline-block"
          >
            ← Timesheets
          </Link>
          <h1 className="page-title">
            Time Entry — {entry.employee.firstName} {entry.employee.lastName}
          </h1>
          <p className="page-subtitle">
            {format(entry.workDate, 'EEEE, MMMM d, yyyy')}
          </p>
        </div>
        <EntryStatusBadge status={entry.status} />
      </div>

      <div className="grid grid-cols-2 gap-6 max-w-3xl">
        <div className="card">
          <div className="card-header">
            <h2 className="text-sm font-semibold">Time Details</h2>
          </div>
          <div className="card-body space-y-3">
            {detailRows.map(([label, value]) => (
              <div key={label} className="flex gap-3">
                <span className="text-xs text-gray-500 w-32 shrink-0 pt-0.5">{label}</span>
                <span className="text-sm">{value}</span>
              </div>
            ))}
            {entry.notes && (
              <div className="pt-2 border-t border-gray-100">
                <p className="text-xs text-gray-500 mb-1">Notes</p>
                <p className="text-sm text-gray-700">{entry.notes}</p>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="text-sm font-semibold">Review</h2>
          </div>
          <div className="card-body">
            {entry.status === 'SUBMITTED' ? (
              <ApprovalButtons entryId={entry.id} />
            ) : (
              <div className="space-y-2">
                <p className="text-sm text-gray-600">
                  This entry has already been reviewed.
                </p>
                {entry.approvedBy && (
                  <p className="text-xs text-gray-500">Reviewed by: {entry.approvedBy}</p>
                )}
                {entry.approvedAt && (
                  <p className="text-xs text-gray-500">
                    At: {format(entry.approvedAt, 'MMM d, yyyy h:mm a')}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
