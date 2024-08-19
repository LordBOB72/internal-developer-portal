import { prisma } from '@/lib/prisma'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function TeamsPage() {
  const teams = await prisma.team.findMany({
    include: {
      members: true,
      _count: { select: { services: true } },
    },
    orderBy: { name: 'asc' },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Teams</h1>
        <Link href="/teams/new"
          className="text-sm px-3 py-1.5 bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 rounded hover:bg-cyan-500/30 transition-colors">
          + New team
        </Link>
      </div>

      <div className="grid gap-3">
        {teams.map((team) => (
          <Link key={team.id} href={`/teams/${team.slug}`}
            className="group bg-surface-1 border border-surface-3 hover:border-cyan-500/40 rounded-lg px-5 py-4 flex items-center justify-between transition-colors">
            <div>
              <p className="font-medium text-sm group-hover:text-cyan-400 transition-colors">{team.name}</p>
              {team.description && (
                <p className="text-xs text-gray-500 mt-0.5">{team.description}</p>
              )}
            </div>
            <div className="flex items-center gap-6 text-xs text-gray-500">
              <span>{team.members.length} member{team.members.length !== 1 ? 's' : ''}</span>
              <span>{team._count.services} service{team._count.services !== 1 ? 's' : ''}</span>
              {team.oncallLink && (
                <a href={team.oncallLink} target="_blank" rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-cyan-400 transition-colors font-mono">
                  on-call ↗
                </a>
              )}
              <span className="text-gray-600">→</span>
            </div>
          </Link>
        ))}
        {teams.length === 0 && (
          <p className="text-sm text-gray-500 font-mono py-8 text-center">No teams yet.</p>
        )}
      </div>
    </div>
  )
}
