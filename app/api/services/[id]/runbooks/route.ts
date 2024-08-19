import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const schema = z.object({
  title:   z.string().min(1),
  content: z.string().min(1),
})

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const runbooks = await prisma.runbook.findMany({
    where: { serviceId: params.id },
    orderBy: { updatedAt: 'desc' },
  })
  return NextResponse.json(runbooks)
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const runbook = await prisma.runbook.create({
    data: { ...parsed.data, serviceId: params.id },
  })
  return NextResponse.json(runbook, { status: 201 })
}
