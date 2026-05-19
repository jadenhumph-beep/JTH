import { format } from 'date-fns'
import { prisma } from '@/lib/db'
import type { ExportFilters } from '@/types'

function escapeCSV(value: unknown): string {
  if (value === null || value === undefined) return ''
  const str = String(value)
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function row(values: unknown[]): string {
  return values.map(escapeCSV).join(',')
}

export async function generateDetailedCSV(filters: ExportFilters): Promise<string> {
  const where: any = {}

  if (filters.employeeId) where.employeeId = filters.employeeId
  if (filters.status) where.status = filters.status
  if (filters.dateFrom || filters.dateTo) {
    where.workDate = {}
    if (filters.dateFrom) where.workDate.gte = new Date(filters.dateFrom)
    if (filters.dateTo) where.workDate.lte = new Date(filters.dateTo)
  }
  if (filters.department) {
    where.employee = { department: filters.department }
  }

  const entries = await prisma.timeEntry.findMany({
    where,
    include: { employee: true },
    orderBy: [{ employee: { lastName: 'asc' } }, { workDate: 'asc' }],
  })

  const generatedAt = format(new Date(), "yyyy-MM-dd'T'HH:mm:ss")

  const headers = [
    'export_generated_at',
    'employee_id',
    'employee_code',
    'employee_name',
    'department',
    'job_title',
    'manager_name',
    'employment_status',
    'pay_type',
    'work_date',
    'week_start_date',
    'month',
    'year',
    'day_of_week',
    'clock_in',
    'clock_out',
    'break_minutes',
    'total_hours',
    'regular_hours',
    'overtime_hours',
    'project_code',
    'task_category',
    'entry_status',
    'notes',
    'approved_by',
    'approved_at',
    'entry_created_at',
    'entry_updated_at',
  ]

  const lines: string[] = [headers.join(',')]

  for (const e of entries) {
    const emp = e.employee
    const weekStart = getWeekStartDate(e.workDate)
    lines.push(
      row([
        generatedAt,
        emp.id,
        emp.employeeCode,
        `${emp.firstName} ${emp.lastName}`,
        emp.department,
        emp.jobTitle,
        emp.managerName ?? '',
        emp.employmentStatus,
        emp.payType,
        format(e.workDate, 'yyyy-MM-dd'),
        format(weekStart, 'yyyy-MM-dd'),
        format(e.workDate, 'MM'),
        format(e.workDate, 'yyyy'),
        format(e.workDate, 'EEEE'),
        e.clockIn ? format(e.clockIn, "yyyy-MM-dd'T'HH:mm:ss") : '',
        e.clockOut ? format(e.clockOut, "yyyy-MM-dd'T'HH:mm:ss") : '',
        e.breakMinutes,
        e.totalHours ?? '',
        e.regularHours ?? '',
        e.overtimeHours ?? '',
        e.projectCode ?? '',
        e.taskCategory ?? '',
        e.status,
        e.notes ?? '',
        e.approvedBy ?? '',
        e.approvedAt ? format(e.approvedAt, "yyyy-MM-dd'T'HH:mm:ss") : '',
        format(e.createdAt, "yyyy-MM-dd'T'HH:mm:ss"),
        format(e.updatedAt, "yyyy-MM-dd'T'HH:mm:ss"),
      ])
    )
  }

  return lines.join('\n')
}

export async function generateSummaryCSV(filters: ExportFilters): Promise<string> {
  const where: any = {}
  if (filters.employeeId) where.employeeId = filters.employeeId
  if (filters.status) where.status = filters.status
  if (filters.dateFrom || filters.dateTo) {
    where.workDate = {}
    if (filters.dateFrom) where.workDate.gte = new Date(filters.dateFrom)
    if (filters.dateTo) where.workDate.lte = new Date(filters.dateTo)
  }
  if (filters.department) {
    where.employee = { department: filters.department }
  }

  const entries = await prisma.timeEntry.findMany({
    where,
    include: { employee: true },
    orderBy: [{ employee: { lastName: 'asc' } }, { workDate: 'asc' }],
  })

  // Group by employee + week
  type WeekKey = string
  type Summary = {
    employeeId: string
    employeeCode: string
    employeeName: string
    department: string
    periodStart: string
    periodEnd: string
    totalHours: number
    regularHours: number
    overtimeHours: number
    daysWorked: Set<string>
    approved: number
    rejected: number
    pending: number
  }

  const map = new Map<WeekKey, Summary>()

  for (const e of entries) {
    const weekStart = getWeekStartDate(e.workDate)
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekEnd.getDate() + 6)
    const key = `${e.employeeId}_${format(weekStart, 'yyyy-MM-dd')}`

    if (!map.has(key)) {
      map.set(key, {
        employeeId: e.employee.id,
        employeeCode: e.employee.employeeCode,
        employeeName: `${e.employee.firstName} ${e.employee.lastName}`,
        department: e.employee.department,
        periodStart: format(weekStart, 'yyyy-MM-dd'),
        periodEnd: format(weekEnd, 'yyyy-MM-dd'),
        totalHours: 0,
        regularHours: 0,
        overtimeHours: 0,
        daysWorked: new Set(),
        approved: 0,
        rejected: 0,
        pending: 0,
      })
    }

    const s = map.get(key)!
    s.totalHours += e.totalHours ?? 0
    s.regularHours += e.regularHours ?? 0
    s.overtimeHours += e.overtimeHours ?? 0
    s.daysWorked.add(format(e.workDate, 'yyyy-MM-dd'))

    if (e.status === 'APPROVED') s.approved++
    else if (e.status === 'REJECTED') s.rejected++
    else if (e.status === 'SUBMITTED') s.pending++
  }

  const generatedAt = format(new Date(), "yyyy-MM-dd'T'HH:mm:ss")

  const headers = [
    'export_generated_at',
    'employee_id',
    'employee_code',
    'employee_name',
    'department',
    'period_start',
    'period_end',
    'total_hours',
    'regular_hours',
    'overtime_hours',
    'days_worked',
    'average_hours_per_day',
    'approved_entries',
    'rejected_entries',
    'pending_entries',
  ]

  const lines: string[] = [headers.join(',')]

  for (const s of map.values()) {
    const daysCount = s.daysWorked.size
    const avgHours = daysCount > 0 ? Math.round((s.totalHours / daysCount) * 100) / 100 : 0
    lines.push(
      row([
        generatedAt,
        s.employeeId,
        s.employeeCode,
        s.employeeName,
        s.department,
        s.periodStart,
        s.periodEnd,
        Math.round(s.totalHours * 100) / 100,
        Math.round(s.regularHours * 100) / 100,
        Math.round(s.overtimeHours * 100) / 100,
        daysCount,
        avgHours,
        s.approved,
        s.rejected,
        s.pending,
      ])
    )
  }

  return lines.join('\n')
}

function getWeekStartDate(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}
