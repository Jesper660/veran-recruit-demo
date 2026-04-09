'use client'

import { startTransition, useMemo, useState } from 'react'

import McpCallBadge from './McpCallBadge'

import { TEAM_MEMBERS } from '@/src/lib/mockData'
import {
  mcp_createInterviewEvent,
  mcp_getInterviewerAvailability,
  mcp_sendEmail,
  mcp_updateStage,
} from '@/src/lib/mockMcp'
import type { Candidate, InterviewSlot, McpCall } from '@/src/lib/types'

interface SchedulingPanelProps {
  candidate: Candidate
  onCandidateUpdate: (candidate: Candidate) => void
}

export default function SchedulingPanel({
  candidate,
  onCandidateUpdate,
}: SchedulingPanelProps) {
  const [selectedInterviewers, setSelectedInterviewers] = useState<string[]>(
    candidate.interviewSlot?.interviewers ?? [],
  )
  const [selectedDate, setSelectedDate] = useState('')
  const [availableSlots, setAvailableSlots] = useState<InterviewSlot[]>([])
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null)
  const [callHistory, setCallHistory] = useState<McpCall[]>([])
  const [activeCall, setActiveCall] = useState<McpCall | null>(null)
  const [confirmation, setConfirmation] = useState<{
    teamsLink: string
    datetime: string
    interviewers: string[]
  } | null>(
    candidate.interviewSlot
      ? {
          teamsLink: candidate.interviewSlot.teamsLink,
          datetime: candidate.interviewSlot.datetime,
          interviewers: candidate.interviewSlot.interviewers,
        }
      : null,
  )
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const selectedSlot = useMemo(
    () => availableSlots.find((slot) => slot.id === selectedSlotId) ?? null,
    [availableSlots, selectedSlotId],
  )

  async function checkAvailability() {
    if (!selectedInterviewers.length || !selectedDate) {
      setErrorMessage('Select at least one interviewer and a date first.')
      return
    }

    setErrorMessage(null)
    setActiveCall({
      server: 'graph',
      tool: 'graph.calendar.find_availability',
      input: '',
      output: '',
      durationMs: 0,
      timestamp: new Date().toISOString(),
    })

    const response = await mcp_getInterviewerAvailability(
      selectedInterviewers,
      `${selectedDate}T00:00:00.000Z`,
    )

    startTransition(() => {
      setAvailableSlots(response.data)
      setSelectedSlotId(response.data[0]?.id ?? null)
      setActiveCall(null)
      setCallHistory([response.mcpCall])
    })
  }

  async function bookInterview() {
    if (!selectedSlot) {
      setErrorMessage('Select an available slot before booking.')
      return
    }

    setErrorMessage(null)
    setCallHistory([])

    setActiveCall({
      server: 'graph',
      tool: 'graph.calendar.create_event',
      input: '',
      output: '',
      durationMs: 0,
      timestamp: new Date().toISOString(),
    })
    const eventResponse = await mcp_createInterviewEvent(
      candidate.id,
      selectedSlot,
      selectedInterviewers,
    )

    setActiveCall({
      server: 'graph',
      tool: 'graph.mail.send',
      input: '',
      output: '',
      durationMs: 0,
      timestamp: new Date().toISOString(),
    })
    const emailResponse = await mcp_sendEmail(
      candidate.email,
      'Veran Recruit interview invitation',
      `Your interview for ${candidate.role} has been scheduled for ${selectedSlot.datetime}. Join here: ${eventResponse.data.teamsUrl}`,
    )

    setActiveCall({
      server: 'recruitment',
      tool: 'recruitment.update_candidate_stage',
      input: '',
      output: '',
      durationMs: 0,
      timestamp: new Date().toISOString(),
    })
    const updatedCandidateResponse = await mcp_updateStage(
      candidate.id,
      'Interview',
      'Interview booked after availability confirmation and invite sent.',
    )

    const updatedCandidate: Candidate = {
      ...updatedCandidateResponse.data,
      interviewSlot: {
        ...selectedSlot,
        interviewers: selectedInterviewers,
        teamsLink: eventResponse.data.teamsUrl,
        status: 'Scheduled',
      },
    }

    startTransition(() => {
      onCandidateUpdate(updatedCandidate)
      setActiveCall(null)
      setCallHistory([
        eventResponse.mcpCall,
        emailResponse.mcpCall,
        updatedCandidateResponse.mcpCall,
      ])
      setConfirmation({
        teamsLink: eventResponse.data.teamsUrl,
        datetime: selectedSlot.datetime,
        interviewers: selectedInterviewers,
      })
    })
  }

  return (
    <div className="space-y-6 px-8 py-8">
      <div className="flex flex-wrap gap-2">
        {callHistory.map((call) => (
          <McpCallBadge
            key={`${call.tool}-${call.timestamp}`}
            server={call.server}
            tool={call.tool}
            isLoading={false}
            durationMs={call.durationMs}
            persist
          />
        ))}
        {activeCall ? (
          <McpCallBadge
            server={activeCall.server}
            tool={activeCall.tool}
            isLoading
          />
        ) : null}
      </div>

      {confirmation ? (
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6">
          <h3 className="text-lg font-semibold text-emerald-900">
            Interview booked
          </h3>
          <div className="mt-4 grid gap-3 text-sm text-emerald-950 md:grid-cols-3">
            <div>
              <div className="font-medium">Date and time</div>
              <div className="mt-1">
                {new Date(confirmation.datetime).toLocaleString('en-GB')}
              </div>
            </div>
            <div>
              <div className="font-medium">Interviewers</div>
              <div className="mt-1">{confirmation.interviewers.join(', ')}</div>
            </div>
            <div>
              <div className="font-medium">Teams link</div>
              <a
                href={confirmation.teamsLink}
                className="mt-1 block break-all text-[#1f6b35] underline"
              >
                {confirmation.teamsLink}
              </a>
            </div>
          </div>
        </div>
      ) : null}

      {!confirmation ? (
        <>
          <section className="rounded-3xl border border-slate-200 p-6">
            <h3 className="text-lg font-semibold text-slate-900">
              Select interviewers
            </h3>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {TEAM_MEMBERS.map((member) => {
                const checked = selectedInterviewers.includes(member.name)

                return (
                  <label
                    key={member.id}
                    className="flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) => {
                        setSelectedInterviewers((current) =>
                          event.target.checked
                            ? [...current, member.name]
                            : current.filter((name) => name !== member.name),
                        )
                      }}
                      className="h-4 w-4 rounded border-slate-300"
                    />
                    <span>
                      <span className="block font-medium text-slate-900">
                        {member.name}
                      </span>
                      <span className="block text-slate-500">{member.email}</span>
                    </span>
                  </label>
                )
              })}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 p-6">
            <h3 className="text-lg font-semibold text-slate-900">
              Check calendar availability
            </h3>
            <div className="mt-4 flex flex-wrap items-end gap-3">
              <label className="text-sm text-slate-600">
                <span className="mb-2 block font-medium text-slate-700">Interview date</span>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(event) => setSelectedDate(event.target.value)}
                  className="h-11 rounded-xl border border-slate-200 px-4 text-sm text-slate-700 outline-none transition focus:border-slate-300"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  void checkAvailability()
                }}
                className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                Check Availability
              </button>
            </div>
          </section>

          {availableSlots.length ? (
            <section className="rounded-3xl border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900">
                Available slots
              </h3>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {availableSlots.map((slot) => {
                  const selected = slot.id === selectedSlotId

                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setSelectedSlotId(slot.id)}
                      className={`rounded-2xl border p-4 text-left transition ${
                        selected
                          ? 'border-[#1f6b35] bg-[#eff7f1]'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-sm font-semibold text-slate-900">
                        {new Date(slot.datetime).toLocaleString('en-GB', {
                          weekday: 'short',
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                      <div className="mt-2 text-sm text-slate-500">
                        {slot.interviewers.join(', ')}
                      </div>
                    </button>
                  )
                })}
              </div>
              <button
                type="button"
                onClick={() => {
                  void bookInterview()
                }}
                className="mt-5 rounded-xl bg-[#1f6b35] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#18552a]"
              >
                Book Interview
              </button>
            </section>
          ) : null}
        </>
      ) : null}

      {errorMessage ? <p className="text-sm text-red-600">{errorMessage}</p> : null}
    </div>
  )
}
