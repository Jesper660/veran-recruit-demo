'use client'

import { useEffect, useMemo, useState } from 'react'
import { Clock3, FileSearch, FileStack, HandCoins } from 'lucide-react'

import McpCallBadge from '@/src/components/McpCallBadge'
import PipelineTable from '@/src/components/PipelineTable'
import TopBar from '@/src/components/TopBar'
import { mcp_getPipeline } from '@/src/lib/mockMcp'
import type { Candidate, McpCall } from '@/src/lib/types'

type PipelineData = Record<string, Candidate[]>

function isCurrentWeek(dateString: string) {
  const date = new Date(dateString)
  const now = new Date()
  const day = now.getDay()
  const mondayOffset = day === 0 ? -6 : 1 - day
  const weekStart = new Date(now)
  weekStart.setHours(0, 0, 0, 0)
  weekStart.setDate(now.getDate() + mondayOffset)

  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekStart.getDate() + 7)

  return date >= weekStart && date < weekEnd
}

export default function Page() {
  const [pipeline, setPipeline] = useState<PipelineData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [mcpCall, setMcpCall] = useState<McpCall | null>(null)
  const [refreshToken, setRefreshToken] = useState(0)

  useEffect(() => {
    let isMounted = true

    async function loadPipeline() {
      setIsLoading(true)

      try {
        const response = await mcp_getPipeline()

        if (!isMounted) {
          return
        }

        setPipeline(response.data)
        setMcpCall(response.mcpCall)
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadPipeline()

    return () => {
      isMounted = false
    }
  }, [refreshToken])

  useEffect(() => {
    function refreshPipeline() {
      setRefreshToken((current) => current + 1)
    }

    window.addEventListener('focus', refreshPipeline)
    window.addEventListener('storage', refreshPipeline)
    window.addEventListener(
      'veran-recruit:candidates-updated',
      refreshPipeline as EventListener,
    )

    return () => {
      window.removeEventListener('focus', refreshPipeline)
      window.removeEventListener('storage', refreshPipeline)
      window.removeEventListener(
        'veran-recruit:candidates-updated',
        refreshPipeline as EventListener,
      )
    }
  }, [])

  const allCandidates = useMemo(
    () => (pipeline ? Object.values(pipeline).flat() : []),
    [pipeline],
  )

  const stats = useMemo(() => {
    const activeCandidates = allCandidates.filter(
      (candidate) => candidate.stage !== 'Rejected' && candidate.stage !== 'Withdrawn',
    )
    const screeningCount = allCandidates.filter(
      (candidate) => candidate.stage === 'Screening',
    ).length
    const interviewsThisWeek = allCandidates.filter(
      (candidate) =>
        candidate.stage === 'Interview' &&
        candidate.interviewSlot &&
        isCurrentWeek(candidate.interviewSlot.datetime),
    ).length
    const offersPending = allCandidates.filter(
      (candidate) => candidate.stage === 'Offer',
    ).length

    return [
      {
        label: 'Total Active',
        value: activeCandidates.length,
        icon: FileStack,
      },
      {
        label: 'In Screening',
        value: screeningCount,
        icon: FileSearch,
      },
      {
        label: 'Interviews This Week',
        value: interviewsThisWeek,
        icon: Clock3,
      },
      {
        label: 'Offers Pending',
        value: offersPending,
        icon: HandCoins,
      },
    ]
  }, [allCandidates])

  const pipelineContext = useMemo(() => {
    const active = allCandidates.filter(
      (candidate) => candidate.stage !== 'Rejected' && candidate.stage !== 'Withdrawn',
    ).length
    const screening = allCandidates.filter(
      (candidate) => candidate.stage === 'Screening',
    ).length
    const interview = allCandidates.filter(
      (candidate) => candidate.stage === 'Interview',
    ).length
    const offer = allCandidates.filter(
      (candidate) => candidate.stage === 'Offer',
    ).length
    const rejected = allCandidates.filter(
      (candidate) => candidate.stage === 'Rejected',
    ).length
    const withdrawn = allCandidates.filter(
      (candidate) => candidate.stage === 'Withdrawn',
    ).length

    return `Active candidates: ${active}. Screening: ${screening}. Interview stage: ${interview}. Offers pending: ${offer}. Rejected: ${rejected}. Withdrawn: ${withdrawn}.`
  }, [allCandidates])

  return (
    <div className="min-h-screen bg-[#f7f8f6]">
      <TopBar pipelineContext={pipelineContext} />

      <div className="space-y-6 px-8 py-6">
        <div className="flex min-h-9 items-center">
          {mcpCall ? (
            <McpCallBadge
              server={mcpCall.server}
              tool={mcpCall.tool}
              isLoading={isLoading}
              durationMs={mcpCall.durationMs}
            />
          ) : isLoading ? (
            <McpCallBadge
              server="recruitment"
              tool="recruitment.get_pipeline"
              isLoading
            />
          ) : null}
        </div>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">{stat.label}</span>
                  <div className="rounded-xl bg-slate-100 p-2 text-slate-600">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">
                  {isLoading ? '--' : stat.value}
                </div>
              </div>
            )
          })}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-lg font-semibold text-slate-900">Candidate Pipeline</h2>
            <p className="mt-1 text-sm text-slate-500">
              Current recruitment activity across the active Veran roles.
            </p>
          </div>
          <PipelineTable candidates={allCandidates} isLoading={isLoading} />
        </section>
      </div>
    </div>
  )
}
