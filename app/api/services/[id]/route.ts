import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const updateSchema = z.object({
  name:         z.string().min(1).optional(),
  description:  z.string().optional(),
  repoUrl:      z.string().url().optional().or(z.literal('')),
  language:     z.string().optional(),
  deployTarget: z.string().optional(),
  tier:         z.number().int().min(1).max(3).optional(),
  status:       z.enum(['active', 'deprecated', 'archived']).optional(),
  teamId:       z.string().nullable().optional(),
  openapiSpec:  z.string().optional(),
})

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const service = await prisma.service.findUnique({
    where: { id: params.id },
    include: {
      team: true,
      slos: true,
      runbooks: true,
      checklists: { orderBy: { order: 'asc' } },
      dependencies: {
        include: { target: { select: { id: true, name: true, slug: true } } },
      },
      dependents: {
        include: { source: { select: { id: true, name: true, slug: true } } },
      },
    },
  })

  if (!service) return NextResponse.json({ error: 'not found' }, { status: 404 })
  return NextResponse.json(service)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json()
  const parsed = updateSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const service = await prisma.service.update({
    where: { id: params.id },
    data: parsed.data,
  })
  return NextResponse.json(service)
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  await prisma.service.update({
    where: { id: params.id },
    data: { status: 'archived' },
  })
  return new NextResponse(null, { status: 204 })
}
