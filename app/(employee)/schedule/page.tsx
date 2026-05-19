import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { format, startOfWeek, addDays } from 'date-fns'

export default async function SchedulePage() {
  const session = await getServerSession(authOptions)
  const employeeId = (session?.user as any)?.employeeId

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
  const weekEnd = addDays(weekStart, 13)

  const schedules = await prisma.schedule.findMany({
    where: { employeeId, shiftDate: { gte: weekStart, lte: weekEnd } },
    orderBy: { shiftDate: 'asc' },
  })

  const days = Array.from({ length: 14 }, (_, i) => addDays(weekStart, i))

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Schedule</h1>
        <p className="page-subtitle">
          Upcoming 2 weeks — read only. Contact your manager to make changes.
        </p>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Day</th>
                <th>Start</th>
                <th>End</th>
                <th>Label</th>
              </tr>
            </thead>
            <tbody>
              {days.map((day) => {
                const shift = schedules.find(
                  (s) =>
                    format(s.shiftDate, 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd')
                )
                const isWeekend = [0, 6].includes(day.getDay())
                return (
                  <tr key={day.toISOString()} className={isWeekend ? 'bg-gray-50' : ''}>
                    <td className="font-medium">{format(day, 'MMM d, yyyy')}</td>
                    <td className="text-gray-500">{format(day, 'EEEE')}</td>
                    <td>
                      {shift ? (
                        format(shift.startTime, 'h:mm a')
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                    <td>
                      {shift ? (
                        format(shift.endTime, 'h:mm a')
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                    <td className="text-gray-500">
                      {shift?.label ?? (isWeekend ? 'Weekend' : 'Not scheduled')}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
