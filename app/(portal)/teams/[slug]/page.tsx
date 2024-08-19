import { notFound } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export default async function TeamDetailPage({ params }: { params: { slug: string } }) {
  const team = await prisma.team.findUnique({
    where: { slug: params.slug },
    include: {
      members: true,
      services: {
        select: { id: true, name: true, slug: true, tier: true, status: true, language: true, description: true },
        orderBy: [{ tier: 'asc' }, { name: 'asc' }],
      },
    },
  })

  if (!team) notFound()

  const leads   = team.members.filter((m) => m.role === 'lead')
  const members = team.members.filter((m) => m.role !== 'lead')

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">{team.name}</h1>
        {team.description && <p className="text-gray-400 text-sm mt-1">{team.description}</p>}
        {team.oncallLink && (
          <a href={team.oncallLink} target="_blank" rel="noopener noreferrer"
            className="text-xs text-cyan-400 hover:text-cyan-300 font-mono mt-2 inline-block">
            ↗ On-call rotation
          </a>
        )}
      </div>

      <section>
        <h2 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">Members</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {[...leads, ...members].map((m) => (
            <div key={m.id} className="bg-surface-1 border border-surface-3 rounded-lg px-4 py-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 font-mono text-xs shrink-0">
                {m.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{m.name}</p>
                <p className="text-xs text-gray-500 truncate">{m.email}</p>
              </div>
              {m.role === 'lead' && (
                <span className="ml-auto text-xs text-yellow-400 font-mono shrink-0">lead</span>
              )}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">
          Owned services ({team.services.length})
        </h2>
        <div className="space-y-2">
          {team.services.map((svc) => (
            <Link key={svc.id} href={`/services/${svc.slug}`}
              className="flex items-center gap-4 bg-surface-1 border border-surface-3 hover:border-cyan-500/40 rounded-lg px-4 py-3 transition-colors">
              <span className="font-mono text-sm text-cyan-400">{svc.name}</span>
              {svc.language && <span className="text-xs text-gray-500">{svc.language}</span>}
              <span className={`ml-auto text-xs font-mono px-1.5 py-0.5 rounded ${
                svc.status === 'active' ? 'text-green-400' : 'text-gray-500'
              }`}>{svc.status}</span>
            </Link>
          ))}
          {team.services.length === 0 && (
            <p className="text-sm text-gray-500 font-mono">No services owned by this team.</p>
          )}
        </div>
      </section>
    </div>
  )
}
