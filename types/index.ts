import { Employee, TimeEntry, User, Schedule, OvertimeConfig } from '@prisma/client'

export type EmployeeWithUser = Employee & { user: User }

export type TimeEntryWithEmployee = TimeEntry & {
  employee: Employee & { user: User }
}

export type AdminDashboardStats = {
  totalEmployees: number
  pendingApprovals: number
  totalHoursThisWeek: number
  totalOvertimeThisWeek: number
  activeEmployeesThisWeek: number
}

export type ExportFilters = {
  employeeId?: string
  department?: string
  status?: string
  dateFrom?: string
  dateTo?: string
}

export { OvertimeConfig }
