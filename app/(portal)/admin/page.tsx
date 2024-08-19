import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  const [serviceCount, teamCount, archivedCount] = await Promise.all([
    prisma.service.count({ where: { status: 'active' } }),
    prisma.team.count(),
    prisma.service.count({ where: { status: 'archived' } }),
  ])

  const staleServices = await prisma.service.findMany({
    where: {
      status: 'active',
      updatedAt: { lt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) },
    },
    select: { id: true, name: true, slug: true, updatedAt: true, team: { select: { name: true } } },
    orderBy: { updatedAt: 'asc' },
    take: 20,
  })

  const noTeam = await prisma.service.findMany({
    where: { status: 'active', teamId: null },
    select: { id: true, name: true, slug: true },
    take: 20,
  })

  return (
    <div className="space-y-8">
      <h1 className="text-xl font-semibold">Admin</h1>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Active services', value: serviceCount },
          { label: 'Teams', value: teamCount },
          { label: 'Archived services', value: archivedCount },
        ].map(({ label, value }) => (
          <div key={label} className="bg-surface-1 border border-surface-3 rounded-lg p-4">
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">{label}</p>
            <p className="text-2xl font-mono">{value}</p>
          </div>
        ))}
      </div>

      <section>
        <h2 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">
          Stale services — not updated in 90+ days
        </h2>
        {staleServices.length === 0
          ? <p className="text-sm text-gray-500 font-mono">None.</p>
          : (
            <div className="space-y-2">
              {staleServices.map((s) => (
                <div key={s.id} className="flex items-center gap-4 bg-surface-1 border border-surface-3 rounded-lg px-4 py-3 text-sm">
                  <span className="font-mono text-cyan-400">{s.name}</span>
                  <span className="text-gray-500">{s.team?.name ?? 'no team'}</span>
                  <span className="ml-auto text-xs text-gray-600 font-mono">
                    {Math.floor((Date.now() - new Date(s.updatedAt).getTime()) / 86400000)}d ago
                  </span>
                </div>
              ))}
            </div>
          )
        }
      </section>

      <section>
        <h2 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">
          Services without an owner
        </h2>
        {noTeam.length === 0
          ? <p className="text-sm text-gray-500 font-mono">All services have owners. ✓</p>
          : (
            <div className="space-y-2">
              {noTeam.map((s) => (
                <div key={s.id} className="flex items-center gap-4 bg-surface-1 border border-yellow-500/20 rounded-lg px-4 py-3 text-sm">
                  <span className="font-mono text-cyan-400">{s.name}</span>
                  <span className="ml-auto text-xs text-yellow-500 font-mono">unowned</span>
                </div>
              ))}
            </div>
          )
        }
      </section>
    </div>
  )
}
