'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Users, X } from 'lucide-react'

import McpCallBadge from '@/src/components/McpCallBadge'
import PipelineTable from '@/src/components/PipelineTable'
import TopBar from '@/src/components/TopBar'
import { mcp_getPipeline, mcp_searchCandidates } from '@/src/lib/mockMcp'
import type { Candidate, McpCall, TalentSearchResult } from '@/src/lib/types'

type PipelineData = Record<string, Candidate[]>

export default function CandidatesPage() {
  const router = useRouter()
  const [pipeline, setPipeline] = useState<PipelineData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [mcpCall, setMcpCall] = useState<McpCall | null>(null)
  const [refreshToken, setRefreshToken] = useState(0)
  const [isTalentSearchOpen, setIsTalentSearchOpen] = useState(false)
  const [searchRole, setSearchRole] = useState('')
  const [searchSkills, setSearchSkills] = useState('')
  const [searchYears, setSearchYears] = useState('')
  const [searchResults, setSearchResults] = useState<TalentSearchResult[]>([])
  const [searchCall, setSearchCall] = useState<McpCall | null>(null)
  const [isSearching, setIsSearching] = useState(false)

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
    function refreshCandidates() {
      setRefreshToken((current) => current + 1)
    }

    window.addEventListener('focus', refreshCandidates)
    window.addEventListener('storage', refreshCandidates)
    window.addEventListener(
      'veran-recruit:candidates-updated',
      refreshCandidates as EventListener,
    )

    return () => {
      window.removeEventListener('focus', refreshCandidates)
      window.removeEventListener('storage', refreshCandidates)
      window.removeEventListener(
        'veran-recruit:candidates-updated',
        refreshCandidates as EventListener,
      )
    }
  }, [])

  const allCandidates = useMemo(
    () => (pipeline ? Object.values(pipeline).flat() : []),
    [pipeline],
  )

  const pipelineContext = useMemo(() => {
    const summary = pipeline
      ? Object.entries(pipeline)
          .map(([stage, items]) => `${stage}: ${items.length}`)
          .join('. ')
      : 'No candidates loaded.'

    return `Candidate list context. ${summary}.`
  }, [pipeline])

  async function runTalentSearch() {
    setIsSearching(true)

    try {
      const response = await mcp_searchCandidates({
        role: searchRole.trim(),
        skills: searchSkills
          .split(',')
          .map((skill) => skill.trim())
          .filter(Boolean),
        minYearsExperience: searchYears ? Number.parseInt(searchYears, 10) : undefined,
      })

      setSearchResults(response.data)
      setSearchCall(response.mcpCall)
    } finally {
      setIsSearching(false)
    }
  }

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
              persist={!isLoading}
            />
          ) : isLoading ? (
            <McpCallBadge
              server="recruitment"
              tool="recruitment.get_pipeline"
              isLoading
            />
          ) : null}
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">All candidates</h2>
              <p className="mt-2 text-sm text-slate-500">
                View the full in-memory recruitment list across every pipeline stage.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setIsTalentSearchOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1f6b35] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#19582c]"
              >
                <Search className="h-4 w-4" />
                Talent search
              </button>
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="rounded-xl bg-white p-2 text-slate-600 shadow-sm">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs uppercase tracking-[0.12em] text-slate-500">
                    Total candidates
                  </div>
                  <div className="text-lg font-semibold text-slate-900">
                    {isLoading ? '--' : allCandidates.length}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h3 className="text-lg font-semibold text-slate-900">Candidate list</h3>
            <p className="mt-1 text-sm text-slate-500">
              Click any row to open the full candidate profile.
            </p>
          </div>
          <PipelineTable candidates={allCandidates} isLoading={isLoading} />
        </section>
      </div>

      {isTalentSearchOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 px-6">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Talent search</h2>
                <p className="mt-2 text-sm text-slate-500">
                  Search the current candidate pool by role, skills, and years of
                  experience.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsTalentSearchOpen(false)}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-6 px-6 py-6 lg:grid-cols-[0.95fr_1.05fr]">
              <section className="space-y-4">
                <div>
                  <label
                    htmlFor="talent-role"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Role
                  </label>
                  <input
                    id="talent-role"
                    value={searchRole}
                    onChange={(event) => setSearchRole(event.target.value)}
                    placeholder="e.g. ServiceNow Consultant"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-slate-300"
                  />
                </div>

                <div>
                  <label
                    htmlFor="talent-skills"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Skills
                  </label>
                  <textarea
                    id="talent-skills"
                    value={searchSkills}
                    onChange={(event) => setSearchSkills(event.target.value)}
                    rows={4}
                    placeholder="Enter comma-separated skills, e.g. Oracle, payroll integrations, stakeholder workshops"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-slate-300"
                  />
                </div>

                <div>
                  <label
                    htmlFor="talent-years"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Minimum years of experience
                  </label>
                  <input
                    id="talent-years"
                    type="number"
                    min="0"
                    value={searchYears}
                    onChange={(event) => setSearchYears(event.target.value)}
                    placeholder="e.g. 5"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-slate-300"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    void runTalentSearch()
                  }}
                  disabled={isSearching || !searchRole.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  <Search className="h-4 w-4" />
                  {isSearching ? 'Searching...' : 'Search talent pool'}
                </button>

                <div className="min-h-9">
                  {searchCall ? (
                    <McpCallBadge
                      server={searchCall.server}
                      tool={searchCall.tool}
                      isLoading={isSearching}
                      durationMs={searchCall.durationMs}
                      persist={!isSearching}
                    />
                  ) : isSearching ? (
                    <McpCallBadge
                      server="recruitment"
                      tool="recruitment.search_talent_pool"
                      isLoading
                    />
                  ) : null}
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">
                      Search results
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Ranked against the current in-memory candidate pool.
                    </p>
                  </div>
                  <div className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600">
                    {searchResults.length} matches
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  {searchResults.length > 0 ? (
                    searchResults.map((result) => (
                      <button
                        key={result.candidate.id}
                        type="button"
                        onClick={() => {
                          setIsTalentSearchOpen(false)
                          router.push(`/candidates/${result.candidate.id}`)
                        }}
                        className="block w-full rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-slate-300 hover:bg-slate-50"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="text-base font-semibold text-slate-900">
                              {result.candidate.name}
                            </div>
                            <div className="mt-1 text-sm text-slate-600">
                              {result.candidate.role} • {result.candidate.stage}
                            </div>
                          </div>
                          <div className="rounded-full bg-[#eaf5ed] px-3 py-1 text-xs font-semibold text-[#1f6b35]">
                            Match score {result.relevanceScore}
                          </div>
                        </div>
                        <p className="mt-3 text-sm leading-6 text-slate-600">
                          {result.summary}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {result.matchedSkills.map((skill) => (
                            <span
                              key={`${result.candidate.id}-${skill}`}
                              className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700"
                            >
                              {skill}
                            </span>
                          ))}
                          {result.yearsExperienceEstimate !== null ? (
                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                              {result.yearsExperienceEstimate} years estimated
                            </span>
                          ) : null}
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-500">
                      Run a search to surface the most relevant candidates for a
                      new role brief.
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
