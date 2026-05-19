import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { timeEntrySchema } from '@/lib/validations'
import { calculateHours } from '@/lib/overtime'
import { startOfWeek, endOfWeek } from 'date-fns'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const employeeId = (session.user as any).employeeId
  if (!employeeId) {
    return NextResponse.json({ error: 'No employee record found' }, { status: 400 })
  }

  const body = await req.json()
  const parsed = timeEntrySchema.safeParse(body)

  if (!parsed.success) {
    const errors: Record<string, string> = {}
    parsed.error.errors.forEach((e) => {
      errors[e.path[0] as string] = e.message
    })
    return NextResponse.json({ errors }, { status: 422 })
  }

  const { workDate, clockIn, clockOut, breakMinutes, projectCode, taskCategory, notes } =
    parsed.data
  const isDraft = body.draft === true

  const clockInDate = new Date(clockIn)
  const clockOutDate = new Date(clockOut)

  const weekStart = startOfWeek(clockInDate, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(clockInDate, { weekStartsOn: 1 })

  const weekEntries = await prisma.timeEntry.findMany({
    where: { employeeId, workDate: { gte: weekStart, lte: weekEnd } },
  })
  const weeklyRegularBefore = weekEntries.reduce((s, e) => s + (e.regularHours ?? 0), 0)

  const { totalHours, regularHours, overtimeHours } = await calculateHours(
    clockInDate,
    clockOutDate,
    breakMinutes,
    weeklyRegularBefore
  )

  const entry = await prisma.timeEntry.create({
    data: {
      employeeId,
      workDate: new Date(workDate),
      clockIn: clockInDate,
      clockOut: clockOutDate,
      breakMinutes,
      totalHours,
      regularHours,
      overtimeHours,
      projectCode: projectCode || null,
      taskCategory: taskCategory || null,
      notes: notes || null,
      status: isDraft ? 'DRAFT' : 'SUBMITTED',
    },
  })

  return NextResponse.json(entry, { status: 201 })
}
