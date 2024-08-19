'use client'

import clsx from 'clsx'

interface Slo {
  id: string
  name: string
  type: string
  target: number
  currentValue: number | null
  errorBudget: number | null
}

export function SloGauge({ slo }: { slo: Slo }) {
  const current = slo.currentValue ?? slo.target
  const healthy = current >= slo.target
  const pct     = Math.min((current / slo.target) * 100, 100)

  return (
    <div className="bg-surface-2 border border-surface-3 rounded-lg p-4 space-y-2">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-500 font-mono uppercase">{slo.type}</p>
          <p className="text-sm font-medium mt-0.5">{slo.name}</p>
        </div>
        <span className={clsx('text-lg font-mono font-semibold', healthy ? 'text-green-400' : 'text-red-400')}>
          {current.toFixed(2)}%
        </span>
      </div>

      {/* gauge bar */}
      <div className="h-1.5 bg-surface-0 rounded-full overflow-hidden">
        <div
          className={clsx('h-full rounded-full transition-all', healthy ? 'bg-green-500' : 'bg-red-500')}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>target {slo.target}%</span>
        {slo.errorBudget !== null && (
          <span className={clsx('font-mono', slo.errorBudget >= 50 ? 'text-green-400' : slo.errorBudget >= 20 ? 'text-yellow-400' : 'text-red-400')}>
            {slo.errorBudget.toFixed(1)}% budget left
          </span>
        )}
      </div>
    </div>
  )
}
