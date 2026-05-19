import { prisma } from '@/lib/db'

export type OvertimeResult = {
  totalHours: number
  regularHours: number
  overtimeHours: number
}

/**
 * Calculate regular vs overtime hours for a single entry.
 * Rules are loaded from OvertimeConfig — not hardcoded.
 * Weekly overtime is checked against the provided weeklyWorkedHours (hours already logged this week before this entry).
 */
export async function calculateHours(
  clockIn: Date,
  clockOut: Date,
  breakMinutes: number,
  weeklyWorkedHoursBefore: number = 0
): Promise<OvertimeResult> {
  const config = await prisma.overtimeConfig.findFirst()
  const dailyThreshold = config?.dailyOvertimeHours ?? 8.0
  const weeklyThreshold = config?.weeklyOvertimeHours ?? 44.0

  const rawMs = clockOut.getTime() - clockIn.getTime()
  const rawHours = rawMs / (1000 * 60 * 60) - breakMinutes / 60
  const totalHours = Math.max(0, Math.round(rawHours * 100) / 100)

  // Daily overtime check
  const dailyOvertime = Math.max(0, totalHours - dailyThreshold)
  const dailyRegular = totalHours - dailyOvertime

  // Weekly overtime check
  const remainingWeeklyRegular = Math.max(0, weeklyThreshold - weeklyWorkedHoursBefore)
  const weeklyRegular = Math.min(dailyRegular, remainingWeeklyRegular)
  const weeklyOvertime = dailyRegular - weeklyRegular

  const overtimeHours = Math.round((dailyOvertime + weeklyOvertime) * 100) / 100
  const regularHours = Math.round((totalHours - overtimeHours) * 100) / 100

  return { totalHours, regularHours, overtimeHours }
}

export function getWeekStart(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  // Week starts Monday
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}
