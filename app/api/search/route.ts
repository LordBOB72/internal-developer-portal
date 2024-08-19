import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const q = new URL(req.url).searchParams.get('q')?.trim() ?? ''
  if (q.length < 2) return NextResponse.json({ services: [], teams: [], runbooks: [] })

  const term = `%${q}%`

  // run all three queries in parallel — no point serialising them
  const [services, teams, runbooks] = await Promise.all([
    prisma.service.findMany({
      where: {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
          { language: { contains: q, mode: 'insensitive' } },
        ],
        status: 'active',
      },
      select: { id: true, name: true, slug: true, description: true, language: true },
      take: 8,
    }),
    prisma.team.findMany({
      where: {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
        ],
      },
      select: { id: true, name: true, slug: true, description: true },
      take: 5,
    }),
    prisma.runbook.findMany({
      where: {
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { content: { contains: q, mode: 'insensitive' } },
        ],
      },
      select: {
        id: true, title: true,
        service: { select: { name: true, slug: true } },
      },
      take: 5,
    }),
  ])

  return NextResponse.json({ services, teams, runbooks })
}
