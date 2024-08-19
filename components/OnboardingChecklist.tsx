'use client'

import { useState } from 'react'
import clsx from 'clsx'

interface Item {
  id: string
  title: string
  description: string | null
  order: number
}

export function OnboardingChecklist({ items }: { items: Item[] }) {
  const [checked, setChecked] = useState<Set<string>>(new Set())

  const toggle = (id: string) =>
    setChecked((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })

  const pct = items.length > 0 ? Math.round((checked.size / items.length) * 100) : 0

  return (
    <div className="bg-surface-1 border border-surface-3 rounded-lg p-5 space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-400">{checked.size} / {items.length} completed</span>
        <span className={clsx('text-xs font-mono', pct === 100 ? 'text-green-400' : 'text-gray-500')}>
          {pct}%
        </span>
      </div>
      <div className="h-1 bg-surface-3 rounded-full overflow-hidden">
        <div className="h-full bg-cyan-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={item.id}
            onClick={() => toggle(item.id)}
            className="flex items-start gap-3 cursor-pointer group"
          >
            <div className={clsx(
              'mt-0.5 w-4 h-4 rounded border shrink-0 flex items-center justify-center transition-colors',
              checked.has(item.id)
                ? 'bg-cyan-500 border-cyan-500'
                : 'border-surface-3 group-hover:border-cyan-500/50'
            )}>
              {checked.has(item.id) && <span className="text-white text-xs">✓</span>}
            </div>
            <div>
              <p className={clsx('text-sm transition-colors', checked.has(item.id) ? 'line-through text-gray-600' : 'text-gray-300')}>
                {item.title}
              </p>
              {item.description && (
                <p className="text-xs text-gray-500 mt-0.5">{item.description}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
