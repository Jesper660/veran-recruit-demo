'use client'

import { useEffect, useMemo, useState } from 'react'

import McpCallBadge from '@/src/components/McpCallBadge'
import TopBar from '@/src/components/TopBar'
import { getOpenRoles, type OpenRole } from '@/src/lib/mockData'
import { mcp_createOpenPosition } from '@/src/lib/mockMcp'
import type { McpCall } from '@/src/lib/types'

const communities = ['DEA', 'FINANCE', 'HR', 'CHANGE', 'DELIVERY'] as const

export default function RolesPage() {
  const [roles, setRoles] = useState<OpenRole[]>([])
  const [title, setTitle] = useState('')
  const [community, setCommunity] =
    useState<(typeof communities)[number]>('HR')
  const [location, setLocation] = useState('London / Hybrid')
  const [employmentType, setEmploymentType] = useState('Permanent')
  const [salaryBand, setSalaryBand] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [mcpCall, setMcpCall] = useState<McpCall | null>(null)
  const [leadResults, setLeadResults] = useState<Record<string, string>>({})
  const [loadingLeadsForRoleId, setLoadingLeadsForRoleId] = useState<string | null>(null)

  useEffect(() => {
    function syncRoles() {
      setRoles([...getOpenRoles()])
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
      roles.length
        ? `Open roles currently in Sage HR: ${roles.map((role) => role.title).join(', ')}.`
        : 'No open roles currently loaded.',
    [roles],
  )

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await mcp_createOpenPosition({
        title: title.trim(),
        community,
        location: location.trim(),
        employmentType: employmentType.trim(),
        salaryBand: salaryBand.trim(),
        jobDescription: jobDescription.trim(),
      })

      setMcpCall(response.mcpCall)
      setRoles((current) => [response.data, ...current])
      setTitle('')
      setCommunity('HR')
      setLocation('London / Hybrid')
      setEmploymentType('Permanent')
      setSalaryBand('')
      setJobDescription('')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function generateLeads(roleItem: OpenRole) {
    setLoadingLeadsForRoleId(roleItem.id)

    try {
      await new Promise((resolve) => setTimeout(resolve, 900))

      const dummyCandidates = [
        `Amelia Rhodes - Senior ${roleItem.title} with 8 years across UK transformation programmes`,
        `Daniel Mercer - Consultant aligned to the ${roleItem.community} community in regulated environments`,
        `Priya Shah - Hybrid specialist with recent experience in ${roleItem.location}`,
        `Oliver Grant - Transformation consultant open to ${roleItem.employmentType.toLowerCase()} roles in the ${roleItem.salaryBand} band`,
      ]

      setLeadResults((current) => ({
        ...current,
        [roleItem.id]: dummyCandidates.join('\n'),
      }))
    } finally {
      setLoadingLeadsForRoleId(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f8f6]">
      <TopBar pipelineContext={pipelineContext} />
      <div className="space-y-6 px-8 py-6">
        <div className="min-h-9">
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

        <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Create new role</h2>
            <p className="mt-2 text-sm text-slate-500">
              Add a new Sage HR role and assign it to a Veran community.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <label className="block text-sm text-slate-700">
                <span className="mb-2 block font-medium">Role title</span>
                <input
                  required
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 px-4 outline-none transition focus:border-slate-300"
                />
              </label>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="block text-sm text-slate-700">
                  <span className="mb-2 block font-medium">Community</span>
                  <select
                    value={community}
                    onChange={(event) =>
                      setCommunity(event.target.value as (typeof communities)[number])
                    }
                    className="h-11 w-full rounded-xl border border-slate-200 px-4 outline-none transition focus:border-slate-300"
                  >
                    {communities.map((entry) => (
                      <option key={entry} value={entry}>
                        {entry}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm text-slate-700">
                  <span className="mb-2 block font-medium">Location</span>
                  <input
                    required
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-200 px-4 outline-none transition focus:border-slate-300"
                  />
                </label>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="block text-sm text-slate-700">
                  <span className="mb-2 block font-medium">Employment type</span>
                  <input
                    required
                    value={employmentType}
                    onChange={(event) => setEmploymentType(event.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-200 px-4 outline-none transition focus:border-slate-300"
                  />
                </label>
                <label className="block text-sm text-slate-700">
                  <span className="mb-2 block font-medium">Salary band</span>
                  <input
                    required
                    value={salaryBand}
                    onChange={(event) => setSalaryBand(event.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-200 px-4 outline-none transition focus:border-slate-300"
                  />
                </label>
              </div>

              <label className="block text-sm text-slate-700">
                <span className="mb-2 block font-medium">Job description</span>
                <textarea
                  required
                  rows={8}
                  value={jobDescription}
                  onChange={(event) => setJobDescription(event.target.value)}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-300"
                />
              </label>

              <button
                type="submit"
                disabled={
                  isSubmitting ||
                  !title.trim() ||
                  !location.trim() ||
                  !employmentType.trim() ||
                  !salaryBand.trim() ||
                  !jobDescription.trim()
                }
                className="rounded-xl bg-[#1f6b35] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#18552a] disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {isSubmitting ? 'Creating role...' : 'Create role'}
              </button>
            </form>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Open roles</h2>
            <p className="mt-2 text-sm text-slate-500">
              Current live demo roles available across Sage HR and the application form.
            </p>

            <div className="mt-6 space-y-4">
              {roles.map((roleItem) => (
                <article
                  key={roleItem.id}
                  className="rounded-2xl border border-slate-200 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">
                        {roleItem.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {roleItem.community} · {roleItem.location} · {roleItem.employmentType}
                      </p>
                    </div>
                    <div className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                      {roleItem.source}
                    </div>
                  </div>
                  <div className="mt-4 text-sm font-medium text-slate-700">
                    {roleItem.salaryBand}
                  </div>
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {roleItem.jobDescription ?? 'Job description not provided.'}
                  </p>
                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() => {
                        void generateLeads(roleItem)
                      }}
                      disabled={loadingLeadsForRoleId === roleItem.id}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:bg-slate-100"
                    >
                      {loadingLeadsForRoleId === roleItem.id
                        ? 'Generating leads...'
                        : 'Generate leads'}
                    </button>
                  </div>
                  {leadResults[roleItem.id] ? (
                    <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-700">
                      <div className="font-medium text-slate-900">Dummy candidate leads</div>
                      <div className="mt-3 whitespace-pre-wrap">
                        {leadResults[roleItem.id]}
                      </div>
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
