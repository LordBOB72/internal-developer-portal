import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createSchema = z.object({
  name:        z.string().min(1),
  slug:        z.string().min(1).regex(/^[a-z0-9-]+$/),
  description: z.string().optional(),
  oncallLink:  z.string().url().optional().or(z.literal('')),
})

export async function GET() {
  const teams = await prisma.team.findMany({
    include: {
      members: true,
      _count: { select: { services: true } },
    },
    orderBy: { name: 'asc' },
  })
  return NextResponse.json(teams)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const team = await prisma.team.create({ data: parsed.data })
  return NextResponse.json(team, { status: 201 })
}
