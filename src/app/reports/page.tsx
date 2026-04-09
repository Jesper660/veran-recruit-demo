'use client'

import { useEffect, useMemo, useState } from 'react'

import ClaudeFormattedText from '@/src/components/ClaudeFormattedText'
import McpCallBadge from '@/src/components/McpCallBadge'
import TopBar from '@/src/components/TopBar'
import { mcp_getPipeline } from '@/src/lib/mockMcp'
import type { Candidate, McpCall } from '@/src/lib/types'

const averageDaysByStage = [
  { stage: 'Applied', days: 4.2 },
  { stage: 'Screening', days: 6.8 },
  { stage: 'Interview', days: 8.1 },
  { stage: 'Offer', days: 5.3 },
]

type PipelineData = Record<string, Candidate[]>

export default function ReportsPage() {
  const [pipeline, setPipeline] = useState<PipelineData | null>(null)
  const [pipelineCall, setPipelineCall] = useState<McpCall | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [reportText, setReportText] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)

  useEffect(() => {
    let mounted = true

    async function loadPipeline() {
      const response = await mcp_getPipeline()

      if (!mounted) {
        return
      }

      setPipeline(response.data)
      setPipelineCall(response.mcpCall)
      setIsLoading(false)
    }

    void loadPipeline()

    return () => {
      mounted = false
    }
  }, [])

  const totals = useMemo(() => {
    if (!pipeline) {
      return []
    }

    return [
      { label: 'Applied', value: pipeline.Applied?.length ?? 0 },
      { label: 'Screening', value: pipeline.Screening?.length ?? 0 },
      { label: 'Interview', value: pipeline.Interview?.length ?? 0 },
      { label: 'Offer', value: pipeline.Offer?.length ?? 0 },
    ]
  }, [pipeline])

  const maxValue = Math.max(...totals.map((entry) => entry.value), 1)
  const pipelineContext = useMemo(
    () =>
      totals.length
        ? totals.map((entry) => `${entry.label}: ${entry.value}`).join('. ')
        : 'No pipeline metrics loaded.',
    [totals],
  )

  async function generateReport() {
    setIsGenerating(true)
    setReportText('')

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message:
            'Write a concise weekly recruitment summary for leadership covering funnel health, interview activity, and any immediate hiring risks.',
          pipelineContext,
        }),
      })

      if (!response.ok || !response.body) {
        throw new Error(await response.text())
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let aggregated = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) {
          break
        }

        aggregated += decoder.decode(value, { stream: true })
        setReportText(aggregated)
      }
    } catch (error) {
      setReportText(
        error instanceof Error ? error.message : 'Unable to generate report.',
      )
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f8f6]">
      <TopBar pipelineContext={pipelineContext} />
      <div className="space-y-6 px-8 py-6">
        <div className="min-h-9">
          {pipelineCall ? (
            <McpCallBadge
              server={pipelineCall.server}
              tool={pipelineCall.tool}
              isLoading={isLoading}
              durationMs={pipelineCall.durationMs}
              persist={!isLoading}
            />
          ) : null}
        </div>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Pipeline funnel</h2>
            <p className="mt-2 text-sm text-slate-500">
              Funnel conversion snapshot using current in-memory recruitment data.
            </p>
            <div className="mt-6 space-y-4">
              {totals.map((entry) => (
                <div key={entry.label}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">{entry.label}</span>
                    <span className="text-slate-500">{entry.value}</span>
                  </div>
                  <div className="h-4 rounded-full bg-slate-100">
                    <div
                      className="h-4 rounded-full bg-[#1f6b35]"
                      style={{ width: `${(entry.value / maxValue) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">
              Average days per stage
            </h2>
            <div className="mt-6 space-y-4">
              {averageDaysByStage.map((entry) => (
                <div
                  key={entry.stage}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                >
                  <span className="font-medium text-slate-700">{entry.stage}</span>
                  <span className="text-sm text-slate-500">{entry.days} days</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Weekly summary
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Generate a recruiter-friendly leadership update using the chat API.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                void generateReport()
              }}
              disabled={isGenerating}
              className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isGenerating ? 'Generating...' : 'Generate Report'}
            </button>
          </div>
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm leading-7 text-slate-700">
            {reportText ? (
              <ClaudeFormattedText content={reportText} />
            ) : (
              'No report generated yet.'
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
