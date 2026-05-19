import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const entry = await prisma.timeEntry.findUnique({ where: { id: params.id } })
  if (!entry) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (entry.status !== 'SUBMITTED') {
    return NextResponse.json({ error: 'Entry is not in submitted state' }, { status: 400 })
  }

  const updated = await prisma.timeEntry.update({
    where: { id: params.id },
    data: {
      status: 'APPROVED',
      approvedBy: session.user?.name ?? session.user?.email ?? 'Admin',
      approvedAt: new Date(),
    },
  })

  return NextResponse.json(updated)
}
