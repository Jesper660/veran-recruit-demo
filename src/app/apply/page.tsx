'use client'

import { useEffect, useMemo, useState } from 'react'

import McpCallBadge from '@/src/components/McpCallBadge'
import TopBar from '@/src/components/TopBar'
import { getOpenRoles, type OpenRole } from '@/src/lib/mockData'
import { mcp_createCandidate } from '@/src/lib/mockMcp'
import type { Candidate, McpCall } from '@/src/lib/types'

const questions = [
  'Why are you interested in this role at Veran Performance?',
  'Describe a complex HR or Finance transformation project you have led or contributed to.',
  'What is your notice period and current salary expectation?',
]

export default function ApplyPage() {
  const [roles, setRoles] = useState<OpenRole[]>([])
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('')
  const [answers, setAnswers] = useState<string[]>(['', '', ''])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [createdCandidate, setCreatedCandidate] = useState<Candidate | null>(null)
  const [mcpCall, setMcpCall] = useState<McpCall | null>(null)

  useEffect(() => {
    function syncRoles() {
      const nextRoles = getOpenRoles()
      setRoles([...nextRoles])
      setRole((current) => current || nextRoles[0]?.title || '')
    }

    syncRoles()
    window.addEventListener('focus', syncRoles)
    window.addEventListener('storage', syncRoles)
    window.addEventListener('veran-recruit:roles-updated', syncRoles as EventListener)

    return () => {
      window.removeEventListener('focus', syncRoles)
      window.removeEventListener('storage', syncRoles)
      window.removeEventListener(
        'veran-recruit:roles-updated',
        syncRoles as EventListener,
      )
    }
  }, [])

  const pipelineContext = useMemo(
    () =>
      `Open Sage HR roles available for application: ${roles.map((entry) => entry.title).join(', ')}.`,
    [roles],
  )

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await mcp_createCandidate({
        name: fullName.trim(),
        email: email.trim(),
        role,
        cvSummary:
          'Candidate-submitted profile. Detailed CV would be attached in the full production workflow.',
        applicationAnswers: questions.map((question, index) => ({
          question,
          answer: answers[index].trim(),
        })),
      })

      setCreatedCandidate(response.data)
      setMcpCall(response.mcpCall)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (createdCandidate) {
    const referenceNumber = `VR-${createdCandidate.id.replace('cand-', '').padStart(4, '0')}`

    return (
      <div className="min-h-screen bg-[#f7f8f6]">
        <TopBar pipelineContext={pipelineContext} />
        <div className="mx-auto max-w-3xl px-8 py-8">
          <div className="mb-5 min-h-9">
            {mcpCall ? (
              <McpCallBadge
                server={mcpCall.server}
                tool={mcpCall.tool}
                isLoading={false}
                durationMs={mcpCall.durationMs}
                persist
              />
            ) : null}
          </div>

          <div className="rounded-3xl border border-emerald-200 bg-white p-8 shadow-sm">
            <div className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-700">
              Application submitted
            </div>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">
              Thank you for applying
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Your application for the {createdCandidate.role} role has been
              recorded in Veran Recruit. A recruiter will review your submission
              and any AI-assisted screening will be checked by a human before a
              decision is made.
            </p>
            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="text-sm text-slate-500">Reference number</div>
              <div className="mt-2 text-2xl font-semibold text-slate-900">
                {referenceNumber}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f7f8f6]">
      <TopBar pipelineContext={pipelineContext} />
      <div className="mx-auto max-w-3xl px-8 py-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5 text-sm leading-7 text-blue-950">
            <p className="font-semibold text-blue-900">AI-assisted screening disclosure</p>
            <p className="mt-2">
              Veran Performance uses AI-assisted screening to support the review
              of applications. All AI assessments are reviewed by a human
              recruiter before any decision is made. You have the right to
              request human-only review by contacting us directly.
            </p>
          </div>

          <div className="mt-8">
            <h2 className="text-3xl font-semibold tracking-tight text-slate-900">
              Apply to Veran Performance
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Complete the application below for one of the open roles currently
              listed in Sage HR.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div className="grid gap-5 md:grid-cols-2">
              <label className="text-sm text-slate-700">
                <span className="mb-2 block font-medium">Full name</span>
                <input
                  required
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 px-4 outline-none transition focus:border-slate-300"
                />
              </label>
              <label className="text-sm text-slate-700">
                <span className="mb-2 block font-medium">Email</span>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 px-4 outline-none transition focus:border-slate-300"
                />
              </label>
            </div>

            <label className="block text-sm text-slate-700">
              <span className="mb-2 block font-medium">Role</span>
              <select
                value={role}
                onChange={(event) => setRole(event.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 px-4 outline-none transition focus:border-slate-300"
              >
                {roles.map((openRole) => (
                  <option key={openRole.id} value={openRole.title}>
                    {openRole.title} · {openRole.location}
                  </option>
                ))}
              </select>
            </label>

            {questions.map((question, index) => (
              <label key={question} className="block text-sm text-slate-700">
                <span className="mb-2 block font-medium">{question}</span>
                <textarea
                  required
                  rows={5}
                  value={answers[index]}
                  onChange={(event) =>
                    setAnswers((current) =>
                      current.map((answer, answerIndex) =>
                        answerIndex === index ? event.target.value : answer,
                      ),
                    )
                  }
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-300"
                />
              </label>
            ))}

            <button
              type="submit"
              disabled={
                isSubmitting ||
                !fullName.trim() ||
                !email.trim() ||
                !role.trim() ||
                answers.some((answer) => !answer.trim())
              }
              className="rounded-xl bg-[#1f6b35] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#18552a] disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isSubmitting ? 'Submitting application...' : 'Submit application'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
