import {
  addCandidate,
  addOpenRole,
  getCandidates,
  getOpenRoles,
  persistCandidates,
} from './mockData'
import type {
  Candidate,
  CandidateAnswer,
  CandidateStage,
  InterviewSlot,
  McpCall,
  NewCandidateInput,
  NewOpenRoleInput,
  ScreeningResult,
  TalentSearchResult,
} from './types'

type McpResponse<T> = Promise<{ data: T; mcpCall: McpCall }>

const randomDelay = () => 400 + Math.floor(Math.random() * 501)

async function withMcpCall<T>(options: {
  server: McpCall['server']
  tool: string
  input: Record<string, unknown>
  run: () => T | Promise<T>
  summarise: (data: T) => string
}): McpResponse<T> {
  const startedAt = Date.now()

  await new Promise((resolve) => setTimeout(resolve, randomDelay()))

  const data = await options.run()

  return {
    data,
    mcpCall: {
      server: options.server,
      tool: options.tool,
      input: JSON.stringify(options.input),
      output: options.summarise(data),
      durationMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
    },
  }
}

function cloneCandidate(candidate: Candidate): Candidate {
  return {
    ...candidate,
    applicationAnswers: candidate.applicationAnswers.map((answer) => ({ ...answer })),
    screeningResult: candidate.screeningResult
      ? {
          ...candidate.screeningResult,
          concerns: [...candidate.screeningResult.concerns],
        }
      : undefined,
    interviewSlot: candidate.interviewSlot ? { ...candidate.interviewSlot } : undefined,
  }
}

function getCandidateOrThrow(candidateId: string): Candidate {
  const candidate = getCandidates().find((item) => item.id === candidateId)

  if (!candidate) {
    throw new Error(`Candidate not found: ${candidateId}`)
  }

  return candidate
}

function estimateYearsExperience(candidate: Candidate) {
  const yearsMatch = candidate.cvSummary.match(/(\d+)\s+years?/i)
  return yearsMatch ? Number.parseInt(yearsMatch[1], 10) : null
}

function getScreeningScoreWeight(score?: ScreeningResult['score']) {
  switch (score) {
    case 'Strong':
      return 15
    case 'Good':
      return 10
    case 'Partial':
      return 5
    default:
      return 0
  }
}

function getRoleTokenMatches(candidateRole: string, requestedRole: string) {
  const roleTokens = requestedRole
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 2)

  return roleTokens.filter((token) => candidateRole.toLowerCase().includes(token))
}

function buildTalentSearchResult(
  candidate: Candidate,
  role: string,
  skills: string[],
  minYearsExperience?: number,
): TalentSearchResult {
  const haystack = [
    candidate.role,
    candidate.cvSummary,
    ...candidate.applicationAnswers.map((answer) => answer.answer),
  ]
    .join(' ')
    .toLowerCase()

  let relevanceScore = 0
  const matchedSkills = skills.filter((skill) => haystack.includes(skill.toLowerCase()))
  const matchedRoleTokens = getRoleTokenMatches(candidate.role, role)
  const estimatedYears = estimateYearsExperience(candidate)

  if (role.trim()) {
    if (candidate.role.toLowerCase() === role.trim().toLowerCase()) {
      relevanceScore += 45
    } else {
      relevanceScore += matchedRoleTokens.length * 10
    }
  }

  relevanceScore += matchedSkills.length * 12
  relevanceScore += getScreeningScoreWeight(candidate.screeningResult?.score)

  if (candidate.stage !== 'Rejected' && candidate.stage !== 'Withdrawn') {
    relevanceScore += 6
  }

  if (typeof minYearsExperience === 'number' && Number.isFinite(minYearsExperience)) {
    if (estimatedYears === null) {
      relevanceScore += 2
    } else if (estimatedYears >= minYearsExperience) {
      relevanceScore += 20
    } else if (estimatedYears >= minYearsExperience - 2) {
      relevanceScore += 10
    }
  }

  const summaryParts: string[] = []

  if (candidate.role.toLowerCase() === role.trim().toLowerCase()) {
    summaryParts.push(`Direct role match for ${role}.`)
  } else if (matchedRoleTokens.length > 0) {
    summaryParts.push(`Role overlaps on ${matchedRoleTokens.join(', ')}.`)
  }

  if (matchedSkills.length > 0) {
    summaryParts.push(`Matched skills: ${matchedSkills.join(', ')}.`)
  }

  if (estimatedYears !== null) {
    summaryParts.push(`Estimated ${estimatedYears} years of relevant experience.`)
  }

  if (candidate.screeningResult?.score) {
    summaryParts.push(`Current screening score: ${candidate.screeningResult.score}.`)
  }

  if (summaryParts.length === 0) {
    summaryParts.push('Broad profile match based on role theme and application content.')
  }

  return {
    candidate: cloneCandidate(candidate),
    relevanceScore,
    matchedSkills,
    yearsExperienceEstimate: estimatedYears,
    summary: summaryParts.join(' '),
  }
}

export async function mcp_getOpenPositions() {
  return withMcpCall({
    server: 'sage',
    tool: 'sage_hr.list_open_positions',
    input: { source: 'Sage HR' },
    run: () => getOpenRoles().map((role) => ({ ...role })),
    summarise: (roles) => `${roles.length} open roles returned from Sage HR`,
  })
}

export async function mcp_createOpenPosition(input: NewOpenRoleInput) {
  return withMcpCall({
    server: 'sage',
    tool: 'sage_hr.create_open_position',
    input: {
      title: input.title,
      community: input.community,
      location: input.location,
    },
    run: () => ({ ...addOpenRole(input) }),
    summarise: (role) => `Open role ${role.title} created in Sage HR`,
  })
}

export async function mcp_getInterviewerAvailability(
  interviewers: string[],
  date: string,
) {
  return withMcpCall({
    server: 'graph',
    tool: 'graph.calendar.find_availability',
    input: { interviewers, date },
    run: () => {
      const day = date.split('T')[0]

      return [
        {
          id: `avail-${day}-1`,
          datetime: `${day}T09:30:00.000Z`,
          interviewers,
          teamsLink: '',
          status: 'Available',
        },
        {
          id: `avail-${day}-2`,
          datetime: `${day}T13:00:00.000Z`,
          interviewers,
          teamsLink: '',
          status: 'Available',
        },
        {
          id: `avail-${day}-3`,
          datetime: `${day}T15:30:00.000Z`,
          interviewers,
          teamsLink: '',
          status: 'Available',
        },
      ] satisfies InterviewSlot[]
    },
    summarise: (slots) =>
      `${slots.length} interview slots found for ${interviewers.join(', ')} on ${date}`,
  })
}

export async function mcp_createInterviewEvent(
  candidateId: string,
  slot: Pick<InterviewSlot, 'id' | 'datetime'>,
  interviewers: string[],
) {
  return withMcpCall({
    server: 'graph',
    tool: 'graph.calendar.create_event',
    input: { candidateId, slot, interviewers },
    run: () => ({
      eventId: `evt_${candidateId}_${slot.id}_${Math.random().toString(36).slice(2, 8)}`,
      teamsUrl: `https://teams.microsoft.com/l/meetup-join/${slot.id}-${candidateId}`,
      scheduledFor: slot.datetime,
    }),
    summarise: (event) => `Interview event ${event.eventId} created for ${event.scheduledFor}`,
  })
}

export async function mcp_sendEmail(to: string, subject: string, body: string) {
  return withMcpCall({
    server: 'graph',
    tool: 'graph.mail.send',
    input: { to, subject, bodyPreview: `${body.slice(0, 80)}${body.length > 80 ? '...' : ''}` },
    run: () => ({
      messageId: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      sent: true,
    }),
    summarise: (result) => `Email sent=${result.sent} with messageId ${result.messageId}`,
  })
}

export async function mcp_updateStage(
  candidateId: string,
  stage: CandidateStage,
  reason?: string,
) {
  return withMcpCall({
    server: 'recruitment',
    tool: 'recruitment.update_candidate_stage',
    input: { candidateId, stage, reason },
    run: () => {
      const candidate = getCandidateOrThrow(candidateId)
      candidate.stage = stage

      if (stage === 'Rejected') {
        candidate.rejectionReason = reason ?? candidate.rejectionReason
        candidate.withdrawalReason = undefined
      } else if (stage === 'Withdrawn') {
        candidate.withdrawalReason = reason ?? candidate.withdrawalReason
        candidate.rejectionReason = undefined
      } else {
        candidate.rejectionReason = undefined
        candidate.withdrawalReason = undefined
      }

      persistCandidates()
      return cloneCandidate(candidate)
    },
    summarise: (candidate) => `${candidate.name} moved to ${candidate.stage}`,
  })
}

export async function mcp_getPipeline() {
  return withMcpCall({
    server: 'recruitment',
    tool: 'recruitment.get_pipeline',
    input: { include: 'all_candidates' },
    run: () => {
      const candidateStore = getCandidates()

      return {
        Applied: candidateStore
          .filter((candidate) => candidate.stage === 'Applied')
          .map(cloneCandidate),
        Screening: candidateStore
        .filter((candidate) => candidate.stage === 'Screening')
          .map(cloneCandidate),
        Interview: candidateStore
        .filter((candidate) => candidate.stage === 'Interview')
          .map(cloneCandidate),
        Offer: candidateStore
          .filter((candidate) => candidate.stage === 'Offer')
          .map(cloneCandidate),
        Rejected: candidateStore
        .filter((candidate) => candidate.stage === 'Rejected')
          .map(cloneCandidate),
        Withdrawn: candidateStore
        .filter((candidate) => candidate.stage === 'Withdrawn')
          .map(cloneCandidate),
      }
    },
    summarise: (pipeline) =>
      `${Object.values(pipeline).reduce((total, items) => total + items.length, 0)} candidates grouped across ${Object.keys(pipeline).length} stages`,
  })
}

export async function mcp_createEmployee(candidate: Candidate) {
  return withMcpCall({
    server: 'sage',
    tool: 'sage_hr.create_employee',
    input: { candidateId: candidate.id, name: candidate.name, role: candidate.role },
    run: () => ({
      employeeId: `sage-emp-${candidate.id}-${Math.random().toString(36).slice(2, 6)}`,
      status: 'created',
    }),
    summarise: (employee) => `Sage employee ${employee.employeeId} created`,
  })
}

export async function mcp_createCandidate(input: NewCandidateInput) {
  return withMcpCall({
    server: 'recruitment',
    tool: 'recruitment.create_candidate',
    input: {
      name: input.name,
      email: input.email,
      role: input.role,
    },
    run: () => {
      const candidate = addCandidate(input)
      return cloneCandidate(candidate)
    },
    summarise: (candidate) => `Candidate ${candidate.id} created for ${candidate.role}`,
  })
}

export async function mcp_searchCandidates(input: {
  role: string
  skills: string[]
  minYearsExperience?: number
}) {
  return withMcpCall({
    server: 'recruitment',
    tool: 'recruitment.search_talent_pool',
    input,
    run: () => {
      return getCandidates()
        .map((candidate) =>
          buildTalentSearchResult(
            candidate,
            input.role,
            input.skills,
            input.minYearsExperience,
          ),
        )
        .filter((result) => result.relevanceScore > 0)
        .sort((left, right) => right.relevanceScore - left.relevanceScore)
        .slice(0, 6)
    },
    summarise: (results) =>
      `${results.length} ranked candidates returned for role ${input.role || 'unspecified'}`,
  })
}

export async function mcp_screenCandidate(
  anonymisedCv: string,
  answers: CandidateAnswer[],
  role: string,
) {
  const startedAt = Date.now()
  const response = await fetch('/api/screen', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      cvSummary: anonymisedCv,
      applicationAnswers: answers,
      roleTitle: role,
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Screening route failed with ${response.status}: ${errorText}`)
  }

  const data = (await response.json()) as ScreeningResult

  return {
    data,
    mcpCall: {
      server: 'recruitment',
      tool: 'recruitment.screen_candidate',
      input: JSON.stringify({
        role,
        anonymisedCvPreview: anonymisedCv.slice(0, 120),
        answersCount: answers.length,
      }),
      output: `Screening completed with score ${data.score}`,
      durationMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
    },
  }
}
