'use client'

import { useEffect, useState } from 'react'

import McpCallBadge from './McpCallBadge'

import type { Candidate, ScreeningResult } from '@/src/lib/types'

interface ScreeningPanelProps {
  candidate: Candidate
  onScreeningComplete: (result: ScreeningResult) => void
  onAdvanceRequest: () => void
  onRejectRequest: () => void
}

interface ScreeningApiResponse {
  result: ScreeningResult
  durationMs?: number
}

const scoreStyles: Record<NonNullable<ScreeningResult['score']>, string> = {
  Strong: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Good: 'bg-blue-100 text-blue-700 border-blue-200',
  Partial: 'bg-amber-100 text-amber-700 border-amber-200',
  Weak: 'bg-red-100 text-red-700 border-red-200',
}

export default function ScreeningPanel({
  candidate,
  onScreeningComplete,
  onAdvanceRequest,
  onRejectRequest,
}: ScreeningPanelProps) {
  const [result, setResult] = useState<ScreeningResult | undefined>(
    candidate.screeningResult,
  )
  const [isLoading, setIsLoading] = useState(false)
  const [durationMs, setDurationMs] = useState<number | undefined>(undefined)
  const [hasReviewed, setHasReviewed] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    setResult(candidate.screeningResult)
    setHasReviewed(false)
  }, [candidate.screeningResult])

  async function runScreening() {
    setIsLoading(true)
    setErrorMessage(null)

    const startedAt = Date.now()

    try {
      const [response] = await Promise.all([
        fetch('/api/screen', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            roleTitle: candidate.role,
            cvSummary: candidate.cvSummary,
            applicationAnswers: candidate.applicationAnswers,
          }),
        }),
        new Promise((resolve) => setTimeout(resolve, 2000)),
      ])

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || 'Screening request failed.')
      }

      const payload = (await response.json()) as ScreeningApiResponse
      const nextResult = payload.result
      const nextDuration = payload.durationMs ?? Date.now() - startedAt

      setResult(nextResult)
      setDurationMs(nextDuration)
      setHasReviewed(false)
      onScreeningComplete(nextResult)
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to complete screening.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6 px-8 py-8">
      <div className="flex min-h-9 items-center">
        {isLoading || result ? (
          <McpCallBadge
            server="recruitment"
            tool="screen_candidate"
            isLoading={isLoading}
            durationMs={durationMs}
            persist={!isLoading && Boolean(result)}
          />
        ) : null}
      </div>

      {!result ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8">
          <h3 className="text-lg font-semibold text-slate-900">
            No AI screening has been run yet
          </h3>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            This will send the anonymised CV summary and application answers to
            the screening API route, which in turn calls the live Anthropic API
            for an advisory assessment.
          </p>
          <button
            type="button"
            onClick={() => {
              void runScreening()
            }}
            className="mt-5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Run AI Screening
          </button>
          {errorMessage ? (
            <p className="mt-4 text-sm text-red-600">{errorMessage}</p>
          ) : null}
        </div>
      ) : (
        <>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-slate-500">
                  AI screening outcome
                </div>
                <div
                  className={`mt-3 inline-flex rounded-2xl border px-4 py-2 text-2xl font-semibold ${scoreStyles[result.score]}`}
                >
                  {result.score}
                </div>
              </div>
              <div className="text-sm text-slate-500">
                Reviewed {new Date(result.timestamp).toLocaleString('en-GB')}
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <article className="rounded-2xl border border-slate-200 p-5">
              <h4 className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">
                Skills match
              </h4>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                {result.skillsMatch}
              </p>
            </article>
            <article className="rounded-2xl border border-slate-200 p-5">
              <h4 className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">
                Experience relevance
              </h4>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                {result.experienceRelevance}
              </p>
            </article>
            <article className="rounded-2xl border border-slate-200 p-5">
              <h4 className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">
                Application quality
              </h4>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                {result.applicationQuality}
              </p>
            </article>
          </div>

          <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
            <article className="rounded-2xl border border-slate-200 p-5">
              <h4 className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">
                Concerns
              </h4>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-600">
                {result.concerns.map((concern) => (
                  <li key={concern}>{concern}</li>
                ))}
              </ul>
            </article>
            <article className="rounded-2xl border border-slate-200 p-5">
              <h4 className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">
                Full reasoning
              </h4>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                {result.reasoning}
              </p>
            </article>
          </div>

          <div className="rounded-2xl border border-yellow-300 bg-yellow-50 p-5">
            <p className="text-sm font-medium text-yellow-900">
              AI assessment is advisory only. A human recruiter must review and
              make the advancement decision.
            </p>
            <label className="mt-4 flex items-center gap-3 text-sm text-yellow-900">
              <input
                type="checkbox"
                checked={hasReviewed}
                onChange={(event) => setHasReviewed(event.target.checked)}
                className="h-4 w-4 rounded border-yellow-400 text-[#1f6b35] focus:ring-[#1f6b35]"
              />
              <span>I have reviewed this assessment</span>
            </label>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={!hasReviewed}
              onClick={onAdvanceRequest}
              className="rounded-xl bg-[#1f6b35] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#18552a] disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              Advance Stage
            </button>
            <button
              type="button"
              disabled={!hasReviewed}
              onClick={onRejectRequest}
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
            >
              Reject
            </button>
          </div>

          {errorMessage ? (
            <p className="text-sm text-red-600">{errorMessage}</p>
          ) : null}
        </>
      )}
    </div>
  )
}
