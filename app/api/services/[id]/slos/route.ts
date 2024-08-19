import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const schema = z.object({
  name:         z.string().min(1),
  type:         z.enum(['availability', 'latency']),
  target:       z.number().min(0).max(100),
  currentValue: z.number().optional(),
  errorBudget:  z.number().optional(),
})

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const slos = await prisma.slo.findMany({ where: { serviceId: params.id } })
  return NextResponse.json(slos)
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const slo = await prisma.slo.create({ data: { ...parsed.data, serviceId: params.id } })
  return NextResponse.json(slo, { status: 201 })
}
