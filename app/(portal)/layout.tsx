'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import clsx from 'clsx'

interface SearchResult {
  services: { id: string; name: string; slug: string; description?: string; language?: string }[]
  teams:    { id: string; name: string; slug: string; description?: string }[]
  runbooks: { id: string; title: string; service: { name: string; slug: string } }[]
}

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [query, setQuery]       = useState('')
  const [results, setResults]   = useState<SearchResult | null>(null)
  const [searching, setSearching] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => {
    clearTimeout(debounceRef.current)
    if (query.length < 2) { setResults(null); return }

    setSearching(true)
    debounceRef.current = setTimeout(async () => {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
      const data = await res.json()
      setResults(data)
      setSearching(false)
    }, 250)
  }, [query])

  const nav = [
    { href: '/services', label: 'Services' },
    { href: '/teams',    label: 'Teams' },
    { href: '/admin',    label: 'Admin' },
  ]

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-surface-3 bg-surface-1 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-6">
          <Link href="/services" className="font-mono text-cyan-400 text-sm font-medium shrink-0">
            ⬡ dev-portal
          </Link>

          <nav className="flex gap-1">
            {nav.map(({ href, label }) => (
              <Link key={href} href={href}
                className={clsx(
                  'px-3 py-1.5 rounded text-sm transition-colors',
                  pathname.startsWith(href)
                    ? 'bg-surface-3 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-surface-2'
                )}
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* global search */}
          <div className="relative ml-auto w-72">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onBlur={() => setTimeout(() => setResults(null), 200)}
              placeholder="Search services, teams, runbooks…"
              className="w-full bg-surface-0 border border-surface-3 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-cyan-500 placeholder-gray-600 font-mono"
            />
            {(results || searching) && (
              <div className="absolute top-full mt-1 w-full bg-surface-1 border border-surface-3 rounded-lg shadow-xl overflow-hidden z-50">
                {searching && <p className="px-4 py-3 text-sm text-gray-500 font-mono animate-pulse">Searching…</p>}
                {results && (
                  <>
                    {results.services.map((s) => (
                      <Link key={s.id} href={`/services/${s.slug}`}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-surface-2 transition-colors"
                        onClick={() => setQuery('')}
                      >
                        <span className="text-xs text-cyan-500 font-mono w-14 shrink-0">service</span>
                        <div className="min-w-0">
                          <p className="text-sm text-gray-200 truncate">{s.name}</p>
                          {s.language && <p className="text-xs text-gray-500">{s.language}</p>}
                        </div>
                      </Link>
                    ))}
                    {results.teams.map((t) => (
                      <Link key={t.id} href={`/teams/${t.slug}`}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-surface-2 transition-colors"
                        onClick={() => setQuery('')}
                      >
                        <span className="text-xs text-purple-400 font-mono w-14 shrink-0">team</span>
                        <p className="text-sm text-gray-200 truncate">{t.name}</p>
                      </Link>
                    ))}
                    {results.runbooks.map((r) => (
                      <Link key={r.id} href={`/services/${r.service.slug}#runbooks`}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-surface-2 transition-colors"
                        onClick={() => setQuery('')}
                      >
                        <span className="text-xs text-yellow-500 font-mono w-14 shrink-0">runbook</span>
                        <div className="min-w-0">
                          <p className="text-sm text-gray-200 truncate">{r.title}</p>
                          <p className="text-xs text-gray-500">{r.service.name}</p>
                        </div>
                      </Link>
                    ))}
                    {!results.services.length && !results.teams.length && !results.runbooks.length && (
                      <p className="px-4 py-3 text-sm text-gray-500">No results for "{query}"</p>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        {children}
      </main>
    </div>
  )
}
