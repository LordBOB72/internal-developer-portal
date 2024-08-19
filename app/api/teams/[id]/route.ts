import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const team = await prisma.team.findUnique({
    where: { id: params.id },
    include: {
      members: true,
      services: {
        select: { id: true, name: true, slug: true, tier: true, status: true, language: true },
        orderBy: [{ tier: 'asc' }, { name: 'asc' }],
      },
    },
  })
  if (!team) return NextResponse.json({ error: 'not found' }, { status: 404 })
  return NextResponse.json(team)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json()
  const team = await prisma.team.update({ where: { id: params.id }, data: body })
  return NextResponse.json(team)
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  await prisma.team.delete({ where: { id: params.id } })
  return new NextResponse(null, { status: 204 })
}
