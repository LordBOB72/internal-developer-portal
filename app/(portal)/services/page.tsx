import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import clsx from 'clsx'

export const dynamic = 'force-dynamic'

const TIER_LABELS: Record<number, string> = { 1: 'Critical', 2: 'Standard', 3: 'Internal' }
const TIER_COLORS: Record<number, string> = {
  1: 'text-red-400 border-red-500/40 bg-red-500/10',
  2: 'text-yellow-400 border-yellow-500/40 bg-yellow-500/10',
  3: 'text-gray-400 border-gray-500/40 bg-gray-500/10',
}

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: { team?: string; status?: string }
}) {
  const services = await prisma.service.findMany({
    where: {
      status: searchParams.status ?? 'active',
      ...(searchParams.team ? { team: { slug: searchParams.team } } : {}),
    },
    include: {
      team: { select: { name: true, slug: true } },
      slos: true,
      _count: { select: { runbooks: true, dependencies: true } },
    },
    orderBy: [{ tier: 'asc' }, { name: 'asc' }],
  })

  const teams = await prisma.team.findMany({
    select: { name: true, slug: true },
    orderBy: { name: 'asc' },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Service Registry</h1>
          <p className="text-sm text-gray-500 mt-0.5">{services.length} services</p>
        </div>
        <Link href="/services/new"
          className="text-sm px-3 py-1.5 bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 rounded hover:bg-cyan-500/30 transition-colors">
          + Register service
        </Link>
      </div>

      {/* filter bar */}
      <div className="flex items-center gap-3 text-sm">
        <span className="text-gray-500">Filter:</span>
        {['active', 'deprecated', 'archived'].map((s) => (
          <Link key={s} href={`/services?status=${s}${searchParams.team ? `&team=${searchParams.team}` : ''}`}
            className={clsx('px-2 py-1 rounded font-mono transition-colors',
              (searchParams.status ?? 'active') === s
                ? 'bg-surface-3 text-white'
                : 'text-gray-500 hover:text-gray-300'
            )}>
            {s}
          </Link>
        ))}
        <span className="text-gray-600 mx-1">|</span>
        <span className="text-gray-500">Team:</span>
        <Link href="/services" className={clsx('px-2 py-1 rounded font-mono transition-colors',
          !searchParams.team ? 'bg-surface-3 text-white' : 'text-gray-500 hover:text-gray-300')}>
          all
        </Link>
        {teams.map((t) => (
          <Link key={t.slug} href={`/services?team=${t.slug}`}
            className={clsx('px-2 py-1 rounded font-mono transition-colors',
              searchParams.team === t.slug ? 'bg-surface-3 text-white' : 'text-gray-500 hover:text-gray-300')}>
            {t.name}
          </Link>
        ))}
      </div>

      <div className="grid gap-3">
        {services.map((svc) => {
          const avgSlo = svc.slos.length
            ? svc.slos.reduce((s, slo) => s + (slo.currentValue ?? slo.target), 0) / svc.slos.length
            : null
          const sloHealthy = avgSlo === null || avgSlo >= (svc.slos[0]?.target ?? 99)

          return (
            <Link key={svc.id} href={`/services/${svc.slug}`}
              className="group bg-surface-1 border border-surface-3 hover:border-cyan-500/40 rounded-lg px-5 py-4 flex items-center gap-6 transition-colors">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-cyan-400 font-medium group-hover:text-cyan-300">{svc.name}</span>
                  <span className={clsx('text-xs px-1.5 py-0.5 rounded border font-mono', TIER_COLORS[svc.tier])}>
                    T{svc.tier}
                  </span>
                  {svc.language && (
                    <span className="text-xs text-gray-500 font-mono">{svc.language}</span>
                  )}
                </div>
                {svc.description && (
                  <p className="text-sm text-gray-400 truncate">{svc.description}</p>
                )}
              </div>

              <div className="flex items-center gap-6 shrink-0 text-xs text-gray-500">
                {svc.team && (
                  <span className="font-mono">{svc.team.name}</span>
                )}
                <span>{svc._count.dependencies} deps</span>
                <span>{svc._count.runbooks} runbooks</span>
                {avgSlo !== null && (
                  <span className={clsx('font-mono', sloHealthy ? 'text-green-400' : 'text-red-400')}>
                    {avgSlo.toFixed(2)}%
                  </span>
                )}
                <span className="text-gray-600">→</span>
              </div>
            </Link>
          )
        })}

        {services.length === 0 && (
          <p className="text-sm text-gray-500 font-mono py-8 text-center">No services found.</p>
        )}
      </div>
    </div>
  )
}
