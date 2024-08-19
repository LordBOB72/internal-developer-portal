import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const { targetId } = await req.json()
  if (!targetId) return NextResponse.json({ error: 'targetId required' }, { status: 400 })

  const dep = await prisma.serviceDependency.create({
    data: { sourceId: params.id, targetId },
  })
  return NextResponse.json(dep, { status: 201 })
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const { targetId } = await req.json()
  await prisma.serviceDependency.deleteMany({
    where: { sourceId: params.id, targetId },
  })
  return new NextResponse(null, { status: 204 })
}
