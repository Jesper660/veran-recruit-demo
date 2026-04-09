'use client'

import { startTransition, useMemo, useState } from 'react'

import ScreeningPanel from './ScreeningPanel'
import SchedulingPanel from './SchedulingPanel'
import TopBar from './TopBar'

import { CANDIDATES } from '@/src/lib/mockData'
import { mcp_updateStage } from '@/src/lib/mockMcp'
import type { Candidate, CandidateStage, ScreeningResult } from '@/src/lib/types'

type CandidateTab = 'Overview' | 'Screening' | 'Schedule'

interface CandidateDetailProps {
  candidate: Candidate
}

interface StageModalState {
  action: 'advance' | 'reject'
}

const stageStyles: Record<CandidateStage, string> = {
  Applied: 'bg-slate-100 text-slate-700',
  Screening: 'bg-blue-100 text-blue-700',
  Interview: 'bg-violet-100 text-violet-700',
  Offer: 'bg-emerald-100 text-emerald-700',
  Rejected: 'bg-red-100 text-red-700',
  Withdrawn: 'bg-slate-200 text-slate-600',
}

function formatDate(dateString: string) {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(dateString))
}

function getNextStage(stage: CandidateStage): CandidateStage {
  switch (stage) {
    case 'Applied':
      return 'Screening'
    case 'Screening':
      return 'Interview'
    case 'Interview':
      return 'Offer'
    default:
      return stage
  }
}

export default function CandidateDetail({
  candidate,
}: CandidateDetailProps) {
  const [activeTab, setActiveTab] = useState<CandidateTab>('Overview')
  const [currentCandidate, setCurrentCandidate] = useState(candidate)
  const [modalState, setModalState] = useState<StageModalState | null>(null)
  const [typedReason, setTypedReason] = useState('')
  const [isSubmittingStage, setIsSubmittingStage] = useState(false)
  const nextStage = useMemo(
    () => getNextStage(currentCandidate.stage),
    [currentCandidate.stage],
  )
  const pipelineContext = useMemo(() => {
    const screening = CANDIDATES.filter((entry) => entry.stage === 'Screening').length
    const interview = CANDIDATES.filter((entry) => entry.stage === 'Interview').length
    const offer = CANDIDATES.filter((entry) => entry.stage === 'Offer').length

    return `Current candidate: ${currentCandidate.name}, role ${currentCandidate.role}, stage ${currentCandidate.stage}. Pipeline snapshot: Screening ${screening}, Interview ${interview}, Offer ${offer}.`
  }, [currentCandidate.name, currentCandidate.role, currentCandidate.stage])

  const tabs: CandidateTab[] = ['Overview', 'Screening', 'Schedule']

  async function submitStageUpdate() {
    if (!modalState || !typedReason.trim()) {
      return
    }

    const targetStage =
      modalState.action === 'reject' ? 'Rejected' : nextStage

    setIsSubmittingStage(true)

    try {
      const response = await mcp_updateStage(
        currentCandidate.id,
        targetStage,
        typedReason.trim(),
      )

      startTransition(() => {
        setCurrentCandidate(response.data)
        setModalState(null)
        setTypedReason('')
      })
    } finally {
      setIsSubmittingStage(false)
    }
  }

  function handleScreeningComplete(result: ScreeningResult) {
    startTransition(() => {
      setCurrentCandidate((previous) => ({
        ...previous,
        screeningResult: result,
        stage: previous.stage === 'Applied' ? 'Screening' : previous.stage,
      }))
      setActiveTab('Screening')
    })
  }

  function handleCandidateUpdate(updatedCandidate: Candidate) {
    startTransition(() => {
      setCurrentCandidate(updatedCandidate)
    })
  }

  const advanceDisabled =
    currentCandidate.stage === 'Offer' ||
    currentCandidate.stage === 'Rejected' ||
    currentCandidate.stage === 'Withdrawn'

  return (
    <div className="min-h-screen bg-[#f7f8f6]">
      <TopBar pipelineContext={pipelineContext} />

      <div className="mx-auto max-w-6xl px-8 py-6">
        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-8 py-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Candidate record
                </p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
                  {currentCandidate.name}
                </h2>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-600">
                  <span>{currentCandidate.role}</span>
                  <span className="text-slate-300">•</span>
                  <span>Applied {formatDate(currentCandidate.appliedDate)}</span>
                  <span className="text-slate-300">•</span>
                  <span>{currentCandidate.email}</span>
                </div>
              </div>
              <span
                className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${stageStyles[currentCandidate.stage]}`}
              >
                {currentCandidate.stage}
              </span>
            </div>
          </div>

          <div className="border-b border-slate-200 px-6">
            <div className="flex gap-2 py-3">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                    activeTab === tab
                      ? 'bg-[#dcebd8] text-[#17331d]'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {activeTab === 'Overview' ? (
            <div className="space-y-8 px-8 py-8">
              <section className="grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div className="text-sm text-slate-500">Current stage</div>
                  <div className="mt-2 text-xl font-semibold text-slate-900">
                    {currentCandidate.stage}
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div className="text-sm text-slate-500">Applied date</div>
                  <div className="mt-2 text-xl font-semibold text-slate-900">
                    {formatDate(currentCandidate.appliedDate)}
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div className="text-sm text-slate-500">AI score</div>
                  <div className="mt-2 text-xl font-semibold text-slate-900">
                    {currentCandidate.screeningResult?.score ?? 'Not yet screened'}
                  </div>
                </div>
              </section>

              <section>
                <h3 className="text-lg font-semibold text-slate-900">
                  CV summary
                </h3>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                  {currentCandidate.cvSummary}
                </p>
              </section>

              <section>
                <h3 className="text-lg font-semibold text-slate-900">
                  Application responses
                </h3>
                <div className="mt-4 space-y-4">
                  {currentCandidate.applicationAnswers.map((answer) => (
                    <div
                      key={answer.question}
                      className="rounded-2xl border border-slate-200 p-5"
                    >
                      <div className="text-sm font-semibold text-slate-900">
                        {answer.question}
                      </div>
                      <p className="mt-2 text-sm leading-7 text-slate-600">
                        {answer.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-6">
                {!currentCandidate.screeningResult ? (
                  <button
                    type="button"
                    onClick={() => setActiveTab('Screening')}
                    className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                  >
                    Run AI Screening
                  </button>
                ) : null}
                <button
                  type="button"
                  disabled={advanceDisabled}
                  onClick={() => setModalState({ action: 'advance' })}
                  className="rounded-xl bg-[#1f6b35] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#18552a] disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  Advance Stage
                </button>
                <button
                  type="button"
                  onClick={() => setModalState({ action: 'reject' })}
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 transition hover:bg-red-100"
                >
                  Reject
                </button>
              </section>
            </div>
          ) : null}

          {activeTab === 'Screening' ? (
            <ScreeningPanel
              candidate={currentCandidate}
              onScreeningComplete={handleScreeningComplete}
              onAdvanceRequest={() => setModalState({ action: 'advance' })}
              onRejectRequest={() => setModalState({ action: 'reject' })}
            />
          ) : null}

          {activeTab === 'Schedule' ? (
            <SchedulingPanel
              candidate={currentCandidate}
              onCandidateUpdate={handleCandidateUpdate}
            />
          ) : null}
        </div>
      </div>

      {modalState ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 px-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <h3 className="text-xl font-semibold text-slate-900">
              {modalState.action === 'advance'
                ? `Advance to ${nextStage}`
                : 'Reject candidate'}
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Type a clear recruiter reason before confirming this status change.
            </p>
            <textarea
              value={typedReason}
              onChange={(event) => setTypedReason(event.target.value)}
              rows={5}
              className="mt-4 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-slate-300"
              placeholder="Enter recruiter rationale"
            />
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setModalState(null)
                  setTypedReason('')
                }}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!typedReason.trim() || isSubmittingStage}
                onClick={() => {
                  void submitStageUpdate()
                }}
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {isSubmittingStage ? 'Saving...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
