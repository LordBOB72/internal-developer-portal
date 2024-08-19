'use client'

import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface Runbook {
  id: string
  title: string
  content: string
  updatedAt: Date
}

export function RunbookViewer({ runbook }: { runbook: Runbook }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="bg-surface-1 border border-surface-3 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-3.5 text-left hover:bg-surface-2 transition-colors"
      >
        <span className="font-medium text-sm">{runbook.title}</span>
        <span className="text-gray-500 text-xs font-mono">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="px-5 py-4 border-t border-surface-3">
          <div className="prose prose-sm prose-invert max-w-none
            prose-headings:text-gray-200 prose-headings:font-medium
            prose-code:text-cyan-400 prose-code:bg-surface-0 prose-code:rounded prose-code:px-1
            prose-pre:bg-surface-0 prose-pre:border prose-pre:border-surface-3
            prose-a:text-cyan-400 prose-strong:text-gray-200
            prose-blockquote:border-l-cyan-500 prose-blockquote:text-gray-400">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {runbook.content}
            </ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  )
}
