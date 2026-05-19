import { z } from 'zod'

export const timeEntrySchema = z.object({
  workDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
  clockIn: z.string().min(1, 'Clock-in time is required'),
  clockOut: z.string().min(1, 'Clock-out time is required'),
  breakMinutes: z.coerce.number().min(0).max(480),
  projectCode: z.string().max(50).optional().or(z.literal('')),
  taskCategory: z.string().max(100).optional().or(z.literal('')),
  notes: z.string().max(500).optional().or(z.literal('')),
}).refine(
  (data) => new Date(data.clockOut) > new Date(data.clockIn),
  { message: 'Clock-out must be after clock-in', path: ['clockOut'] }
)

export const profileUpdateSchema = z.object({
  phone: z.string().max(20).optional().or(z.literal('')),
  address: z.string().max(200).optional().or(z.literal('')),
  emergencyContact: z.string().max(200).optional().or(z.literal('')),
})

export const exportFilterSchema = z.object({
  employeeId: z.string().optional(),
  department: z.string().optional(),
  status: z.enum(['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED', 'all']).optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
})
