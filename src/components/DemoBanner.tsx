'use client'

import { useState } from 'react'
import { X } from 'lucide-react'

export default function DemoBanner() {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) {
    return null
  }

  return (
    <div className="fixed inset-x-0 top-0 z-[60] border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-sm text-amber-950">
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-3">
        <span className="font-medium">
          Demo mode — MCP servers are simulated. Only the AI screening uses the
          live Anthropic API.
        </span>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="rounded-md p-1 text-amber-700 transition hover:bg-amber-100 hover:text-amber-900"
          aria-label="Dismiss demo banner"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
