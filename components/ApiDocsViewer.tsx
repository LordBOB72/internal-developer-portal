'use client'

import { useMemo } from 'react'
import dynamic from 'next/dynamic'
import YAML from 'yaml'

// swagger-ui-react doesn't support SSR
const SwaggerUI = dynamic(() => import('swagger-ui-react'), { ssr: false })

export function ApiDocsViewer({ spec }: { spec: string }) {
  const parsed = useMemo(() => {
    try {
      return spec.trimStart().startsWith('{') ? JSON.parse(spec) : YAML.parse(spec)
    } catch {
      return null
    }
  }, [spec])

  if (!parsed) {
    return <p className="px-4 py-3 text-sm text-red-400 font-mono">Could not parse OpenAPI spec.</p>
  }

  return (
    <div className="p-4">
      <SwaggerUI spec={parsed} />
    </div>
  )
}
