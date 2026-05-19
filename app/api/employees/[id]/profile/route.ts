import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { profileUpdateSchema } from '@/lib/validations'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const isAdmin = (session.user as any).role === 'ADMIN'
  const employeeId = (session.user as any).employeeId

  if (!isAdmin && employeeId !== params.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const parsed = profileUpdateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 422 })
  }

  const updated = await prisma.employee.update({
    where: { id: params.id },
    data: {
      phone: parsed.data.phone || null,
      address: parsed.data.address || null,
      emergencyContact: parsed.data.emergencyContact || null,
    },
  })

  return NextResponse.json(updated)
}
