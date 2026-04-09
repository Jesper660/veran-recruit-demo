'use client'

import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, LoaderCircle } from 'lucide-react'

type McpServer = 'recruitment' | 'sage' | 'graph'

interface McpCallBadgeProps {
  server: McpServer
  tool: string
  isLoading: boolean
  durationMs?: number
  persist?: boolean
}

const serverStyles: Record<
  McpServer,
  { label: string; pillClassName: string }
> = {
  recruitment: {
    label: 'Recruitment',
    pillClassName: 'bg-teal-100 text-teal-700',
  },
  graph: {
    label: 'Graph',
    pillClassName: 'bg-blue-100 text-blue-700',
  },
  sage: {
    label: 'Sage HR',
    pillClassName: 'bg-amber-100 text-amber-700',
  },
}

export default function McpCallBadge({
  server,
  tool,
  isLoading,
  durationMs,
  persist = false,
}: McpCallBadgeProps) {
  const [dismissedKey, setDismissedKey] = useState<string | null>(null)
  const callKey = useMemo(
    () => `${server}:${tool}:${isLoading ? 'loading' : durationMs ?? 'complete'}`,
    [durationMs, isLoading, server, tool],
  )
  const visible = isLoading || dismissedKey !== callKey

  useEffect(() => {
    if (isLoading || !tool || persist) {
      return
    }

    const timeoutId = window.setTimeout(() => {
      setDismissedKey(callKey)
    }, 4000)

    return () => window.clearTimeout(timeoutId)
  }, [callKey, isLoading, persist, tool])

  if (!visible) {
    return null
  }

  const serverStyle = serverStyles[server]

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600 shadow-sm">
      {isLoading ? (
        <>
          <LoaderCircle className="h-3.5 w-3.5 animate-spin text-slate-500" />
          <span className="font-medium text-slate-700">Calling MCP</span>
          <span className={`rounded-full px-2 py-0.5 font-medium ${serverStyle.pillClassName}`}>
            {serverStyle.label}
          </span>
          <span className="text-slate-500">{tool}</span>
        </>
      ) : (
        <>
          <CheckCircle2 className="h-3.5 w-3.5 text-[#1f6b35]" />
          <span className={`rounded-full px-2 py-0.5 font-medium ${serverStyle.pillClassName}`}>
            {serverStyle.label}
          </span>
          <span className="font-medium text-slate-700">{tool}</span>
          {durationMs ? <span className="text-slate-500">{durationMs}ms</span> : null}
        </>
      )}
    </div>
  )
}
