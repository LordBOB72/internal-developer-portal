import { notFound } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { SloGauge } from '@/components/SloGauge'
import { RunbookViewer } from '@/components/RunbookViewer'
import { DependencyGraph } from '@/components/DependencyGraph'
import { ApiDocsViewer } from '@/components/ApiDocsViewer'
import { OnboardingChecklist } from '@/components/OnboardingChecklist'

export const dynamic = 'force-dynamic'

export default async function ServiceDetailPage({ params }: { params: { slug: string } }) {
  const service = await prisma.service.findUnique({
    where: { slug: params.slug },
    include: {
      team: { include: { members: true } },
      slos: true,
      runbooks: { orderBy: { updatedAt: 'desc' } },
      checklists: { orderBy: { order: 'asc' } },
      dependencies: {
        include: { target: { select: { id: true, name: true, slug: true, tier: true } } },
      },
      dependents: {
        include: { source: { select: { id: true, name: true, slug: true, tier: true } } },
      },
    },
  })

  if (!service) notFound()

  // fetch all services for the dependency graph — we only need name/id/deps
  const allServices = await prisma.service.findMany({
    where: { status: 'active' },
    select: {
      id: true, name: true, slug: true,
      dependencies: { select: { targetId: true } },
    },
  })

  return (
    <div className="space-y-8">
      {/* header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-semibold font-mono text-cyan-400">{service.name}</h1>
            <span className="text-xs px-2 py-0.5 rounded bg-surface-3 text-gray-400 font-mono">
              tier {service.tier}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded font-mono ${
              service.status === 'active' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'
            }`}>
              {service.status}
            </span>
          </div>
          {service.description && (
            <p className="text-gray-400 text-sm max-w-2xl">{service.description}</p>
          )}
          <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
            {service.team && (
              <Link href={`/teams/${service.team.slug}`} className="hover:text-cyan-400 transition-colors">
                👥 {service.team.name}
              </Link>
            )}
            {service.repoUrl && (
              <a href={service.repoUrl} target="_blank" rel="noopener noreferrer"
                className="hover:text-cyan-400 transition-colors font-mono">
                ↗ repo
              </a>
            )}
            {service.language && <span>{service.language}</span>}
            {service.deployTarget && <span className="font-mono">{service.deployTarget}</span>}
          </div>
        </div>
      </div>

      {/* SLOs */}
      {service.slos.length > 0 && (
        <section>
          <h2 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">SLOs</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {service.slos.map((slo) => (
              <SloGauge key={slo.id} slo={slo} />
            ))}
          </div>
        </section>
      )}

      {/* dependency graph */}
      <section id="dependencies">
        <h2 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">
          Dependency graph
        </h2>
        <div className="bg-surface-1 border border-surface-3 rounded-lg overflow-hidden" style={{ height: 380 }}>
          <DependencyGraph
            focusId={service.id}
            nodes={allServices.map((s) => ({ id: s.id, name: s.name, slug: s.slug }))}
            edges={allServices.flatMap((s) =>
              s.dependencies.map((d) => ({ source: s.id, target: d.targetId }))
            )}
          />
        </div>
      </section>

      {/* API docs */}
      {service.openapiSpec && (
        <section id="api">
          <h2 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">API Documentation</h2>
          <div className="bg-surface-1 border border-surface-3 rounded-lg overflow-hidden">
            <ApiDocsViewer spec={service.openapiSpec} />
          </div>
        </section>
      )}

      {/* runbooks */}
      {service.runbooks.length > 0 && (
        <section id="runbooks">
          <h2 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">Runbooks</h2>
          <div className="space-y-3">
            {service.runbooks.map((rb) => (
              <RunbookViewer key={rb.id} runbook={rb} />
            ))}
          </div>
        </section>
      )}

      {/* onboarding checklist */}
      {service.checklists.length > 0 && (
        <section id="onboarding">
          <h2 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">
            Onboarding checklist
          </h2>
          <OnboardingChecklist items={service.checklists} />
        </section>
      )}

      {/* dependencies list */}
      {(service.dependencies.length > 0 || service.dependents.length > 0) && (
        <section>
          <h2 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">Dependencies</h2>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-xs text-gray-500 mb-2">Calls</p>
              <div className="space-y-1.5">
                {service.dependencies.map((d) => (
                  <Link key={d.id} href={`/services/${d.target.slug}`}
                    className="flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300 font-mono">
                    → {d.target.name}
                  </Link>
                ))}
                {!service.dependencies.length && <p className="text-xs text-gray-600">none</p>}
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-2">Called by</p>
              <div className="space-y-1.5">
                {service.dependents.map((d) => (
                  <Link key={d.id} href={`/services/${d.source.slug}`}
                    className="flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300 font-mono">
                    ← {d.source.name}
                  </Link>
                ))}
                {!service.dependents.length && <p className="text-xs text-gray-600">none</p>}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
