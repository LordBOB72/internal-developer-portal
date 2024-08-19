import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createSchema = z.object({
  name:         z.string().min(1),
  slug:         z.string().min(1).regex(/^[a-z0-9-]+$/),
  description:  z.string().optional(),
  repoUrl:      z.string().url().optional().or(z.literal('')),
  language:     z.string().optional(),
  deployTarget: z.string().optional(),
  tier:         z.number().int().min(1).max(3).optional(),
  teamId:       z.string().optional(),
  openapiSpec:  z.string().optional(),
})

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const teamId = searchParams.get('teamId')
  const status = searchParams.get('status') ?? 'active'

  const services = await prisma.service.findMany({
    where: {
      ...(teamId ? { teamId } : {}),
      status,
    },
    include: {
      team: { select: { id: true, name: true, slug: true } },
      slos: true,
      _count: { select: { runbooks: true, dependencies: true } },
    },
    orderBy: [{ tier: 'asc' }, { name: 'asc' }],
  })

  return NextResponse.json(services)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const service = await prisma.service.create({ data: parsed.data })
  return NextResponse.json(service, { status: 201 })
}
