import type {
  Candidate,
  InterviewSlot,
  NewCandidateInput,
  NewOpenRoleInput,
  ScreeningResult,
} from './types'

const CANDIDATE_STORAGE_KEY = 'veran-recruit-demo:candidates'
const OPEN_ROLE_STORAGE_KEY = 'veran-recruit-demo:open-roles'

export interface OpenRole {
  id: string
  title: string
  community: 'DEA' | 'FINANCE' | 'HR' | 'CHANGE' | 'DELIVERY'
  location: string
  employmentType: string
  salaryBand: string
  source: 'Sage HR'
  jobDescription?: string
}

export interface TeamMember {
  id: string
  name: string
  email: string
}

const teamsLink = (meetingId: string) =>
  `https://teams.microsoft.com/l/meetup-join/${meetingId}`

const interviewSlot = (
  id: string,
  datetime: string,
  interviewers: string[],
): InterviewSlot => ({
  id,
  datetime,
  interviewers,
  teamsLink: teamsLink(id),
  status: 'Scheduled',
})

const BASE_OPEN_ROLES: OpenRole[] = [
  {
    id: 'sage-role-001',
    title: 'HR Transformation Lead',
    community: 'HR',
    location: 'London / Hybrid',
    employmentType: 'Permanent',
    salaryBand: 'GBP 85,000-95,000 + bonus',
    source: 'Sage HR',
  },
  {
    id: 'sage-role-002',
    title: 'ServiceNow Consultant',
    community: 'DEA',
    location: 'Manchester / Hybrid',
    employmentType: 'Permanent',
    salaryBand: 'GBP 65,000-78,000 + bonus',
    source: 'Sage HR',
  },
  {
    id: 'sage-role-003',
    title: 'Oracle HCM Specialist',
    community: 'DELIVERY',
    location: 'Birmingham / Remote First',
    employmentType: 'Permanent',
    salaryBand: 'GBP 70,000-82,000 + bonus',
    source: 'Sage HR',
  },
  {
    id: 'sage-role-004',
    title: 'Finance Systems Analyst',
    community: 'FINANCE',
    location: 'Leeds / Hybrid',
    employmentType: 'Permanent',
    salaryBand: 'GBP 58,000-68,000 + bonus',
    source: 'Sage HR',
  },
]

function cloneRole(role: OpenRole): OpenRole {
  return { ...role }
}

function replaceOpenRoles(nextRoles: OpenRole[]) {
  OPEN_ROLES.splice(0, OPEN_ROLES.length, ...nextRoles.map(cloneRole))
}

function syncOpenRolesFromStorage() {
  if (typeof window === 'undefined') {
    return
  }

  const raw = window.localStorage.getItem(OPEN_ROLE_STORAGE_KEY)

  if (!raw) {
    window.localStorage.setItem(OPEN_ROLE_STORAGE_KEY, JSON.stringify(OPEN_ROLES))
    return
  }

  try {
    const parsed = JSON.parse(raw) as OpenRole[]

    if (Array.isArray(parsed) && parsed.length > 0) {
      replaceOpenRoles(parsed)
    }
  } catch {
    window.localStorage.setItem(OPEN_ROLE_STORAGE_KEY, JSON.stringify(OPEN_ROLES))
  }
}

export function persistOpenRoles() {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(OPEN_ROLE_STORAGE_KEY, JSON.stringify(OPEN_ROLES))
  window.dispatchEvent(new CustomEvent('veran-recruit:roles-updated'))
}

export const OPEN_ROLES: OpenRole[] = BASE_OPEN_ROLES.map(cloneRole)

export const TEAM_MEMBERS: TeamMember[] = [
  { id: 'tm-001', name: 'Amelia Foster', email: 'amelia.foster@veranperformance.co.uk' },
  { id: 'tm-002', name: 'James Cartwright', email: 'james.cartwright@veranperformance.co.uk' },
  { id: 'tm-003', name: 'Priya Mehta', email: 'priya.mehta@veranperformance.co.uk' },
  { id: 'tm-004', name: 'Oliver Bennett', email: 'oliver.bennett@veranperformance.co.uk' },
  { id: 'tm-005', name: 'Hannah Sinclair', email: 'hannah.sinclair@veranperformance.co.uk' },
]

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

function replaceCandidates(nextCandidates: Candidate[]) {
  CANDIDATES.splice(0, CANDIDATES.length, ...nextCandidates.map(cloneCandidate))
}

function syncCandidatesFromStorage() {
  if (typeof window === 'undefined') {
    return
  }

  const raw = window.localStorage.getItem(CANDIDATE_STORAGE_KEY)

  if (!raw) {
    window.localStorage.setItem(CANDIDATE_STORAGE_KEY, JSON.stringify(CANDIDATES))
    return
  }

  try {
    const parsed = JSON.parse(raw) as Candidate[]

    if (Array.isArray(parsed) && parsed.length > 0) {
      replaceCandidates(parsed)
    }
  } catch {
    window.localStorage.setItem(CANDIDATE_STORAGE_KEY, JSON.stringify(CANDIDATES))
  }
}

export function persistCandidates() {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(CANDIDATE_STORAGE_KEY, JSON.stringify(CANDIDATES))
  window.dispatchEvent(new CustomEvent('veran-recruit:candidates-updated'))
}

const BASE_CANDIDATES: Candidate[] = [
  {
    id: 'cand-001',
    name: 'Charlotte McBride',
    email: 'charlotte.mcbride@gmail.com',
    role: 'HR Transformation Lead',
    stage: 'Applied',
    appliedDate: '2026-04-03T09:12:00.000Z',
    cvSummary:
      'Senior HR transformation programme manager with 11 years delivering shared services redesign, HR operating model changes and Workday readiness activity across retail and transport clients.',
    applicationAnswers: [
      {
        question: 'Why do you want to join Veran Performance?',
        answer:
          'Veran sits in the space I know best: complex people change backed by systems delivery. I want to work in a consultancy that is still hands-on with clients rather than purely selling strategy decks.',
      },
      {
        question: 'Describe a transformation project you have led.',
        answer:
          'I led the mobilisation for an HR operating model redesign for a national retailer, aligning HRBP, shared services and employee relations processes across 1,200 managers before the technology workstream started.',
      },
      {
        question: 'What are your notice period and salary expectations?',
        answer:
          'I am on a 6 week notice period and looking for a base salary in the GBP 90k range depending on bonus and travel expectations.',
      },
    ],
  },
  {
    id: 'cand-002',
    name: 'Daniel Whitmore',
    email: 'daniel.whitmore@outlook.com',
    role: 'ServiceNow Consultant',
    stage: 'Applied',
    appliedDate: '2026-04-04T14:26:00.000Z',
    cvSummary:
      'ServiceNow consultant focused on HRSD and employee workflows, with implementation experience across two mid-market financial services clients and a background in process mapping.',
    applicationAnswers: [
      {
        question: 'Why do you want to join Veran Performance?',
        answer:
          'I am looking for a consultancy where ServiceNow is part of a broader transformation conversation. Veran’s HR and finance focus is more compelling than generic platform delivery.',
      },
      {
        question: 'Describe a transformation project you have led.',
        answer:
          'I owned the HR case management workstream for a building society, moving manual onboarding and policy queries into ServiceNow with new SLAs and knowledge content.',
      },
      {
        question: 'What are your notice period and salary expectations?',
        answer:
          'My notice period is one month. I would expect around GBP 72k plus a sensible training budget for ServiceNow accreditations.',
      },
    ],
  },
  {
    id: 'cand-003',
    name: 'Eleanor Price',
    email: 'eleanor.price@icloud.com',
    role: 'Finance Systems Analyst',
    stage: 'Applied',
    appliedDate: '2026-04-06T08:41:00.000Z',
    cvSummary:
      'Finance systems analyst with experience in Oracle ERP reporting, chart of accounts redesign and data migration support for manufacturing and professional services organisations.',
    applicationAnswers: [
      {
        question: 'Why do you want to join Veran Performance?',
        answer:
          'The attraction is the mix of consulting and delivery. I want to work on finance transformation projects where process, data and stakeholder adoption all matter.',
      },
      {
        question: 'Describe a transformation project you have led.',
        answer:
          'I coordinated reporting design and UAT for a finance standardisation programme, replacing 70 local reporting packs with a common Oracle-based model across five UK entities.',
      },
      {
        question: 'What are your notice period and salary expectations?',
        answer:
          'I can join after four weeks and I am targeting GBP 62k to 66k depending on the role scope.',
      },
    ],
  },
  {
    id: 'cand-004',
    name: 'Ravi Kulkarni',
    email: 'ravi.kulkarni@gmail.com',
    role: 'Oracle HCM Specialist',
    stage: 'Screening',
    appliedDate: '2026-03-28T11:03:00.000Z',
    cvSummary:
      'Oracle HCM Cloud consultant with 8 years across Core HR, Talent Management and UK payroll integrations, including solution design for public sector and utilities clients.',
    applicationAnswers: [
      {
        question: 'Why do you want to join Veran Performance?',
        answer:
          'I want to move from a broad ERP consultancy into a specialist firm where HR transformation is the centre of the conversation and not a side practice.',
      },
      {
        question: 'Describe a transformation project you have led.',
        answer:
          'I was functional lead for an Oracle HCM rollout in a utilities business, covering position hierarchy clean-up, talent profile redesign and payroll vendor integration testing.',
      },
      {
        question: 'What are your notice period and salary expectations?',
        answer:
          'I have a 2 month notice period and would expect around GBP 78k base.',
      },
    ],
    screeningResult: {
      score: 'Strong',
      skillsMatch:
        'Direct Oracle HCM Cloud experience across Core HR, Talent and integration design matches the role well.',
      experienceRelevance:
        'Has delivered two UK-based transformation programmes in regulated environments, which is close to Veran’s client profile.',
      applicationQuality:
        'Clear, detailed examples with credible delivery ownership and sensible salary alignment.',
      concerns: ['Notice period is at the longer end for current hiring demand.'],
      reasoning:
        'Ravi demonstrates practical Oracle HCM delivery rather than generic ERP experience. His example references position management, payroll integration and testing governance, which suggests he has operated beyond configuration alone. The application reads like someone who understands consulting delivery and stakeholder management, not just system administration.',
      reviewedBy: 'Amelia Foster',
      timestamp: '2026-04-07T10:14:00.000Z',
    },
  },
  {
    id: 'cand-005',
    name: 'Megan Ellison',
    email: 'megan.ellison@live.co.uk',
    role: 'Change Management Consultant',
    stage: 'Screening',
    appliedDate: '2026-03-30T15:18:00.000Z',
    cvSummary:
      'Change consultant with experience in stakeholder impact assessments, communications planning and training design for HRIS and finance process change in NHS and education clients.',
    applicationAnswers: [
      {
        question: 'Why do you want to join Veran Performance?',
        answer:
          'Your proposition is attractive because change is treated as part of delivery. I want to work somewhere that expects measurable adoption, not just communications activity.',
      },
      {
        question: 'Describe a transformation project you have led.',
        answer:
          'I managed the change workstream for an HR and payroll process redesign in a university, including union briefings, manager toolkits and cutover support for 4,500 employees.',
      },
      {
        question: 'What are your notice period and salary expectations?',
        answer:
          'I am available in four weeks and seeking GBP 68k to 72k.',
      },
    ],
    screeningResult: {
      score: 'Good',
      skillsMatch:
        'Strong organisational change capability and relevant HR systems exposure, though less direct consulting experience in private sector transformation.',
      experienceRelevance:
        'Examples are relevant to people change and adoption, particularly in complex stakeholder settings.',
      applicationQuality:
        'Structured answers with enough detail to evidence ownership, although technical depth is lighter than some competing applicants.',
      concerns: [
        'Most examples are from public sector programmes rather than commercial consultancy settings.',
      ],
      reasoning:
        'Megan’s value is in structured change execution. Her application shows she can design communications, training and stakeholder engagement around HR process change, and the university example is credible. She is a solid fit if the role leans toward adoption and change delivery rather than enterprise architecture or product configuration.',
      reviewedBy: 'James Cartwright',
      timestamp: '2026-04-07T13:42:00.000Z',
    },
  },
  {
    id: 'cand-006',
    name: 'Thomas Greaves',
    email: 'thomas.greaves@yahoo.co.uk',
    role: 'Finance Systems Analyst',
    stage: 'Screening',
    appliedDate: '2026-03-31T07:52:00.000Z',
    cvSummary:
      'Finance analyst with strong reporting and reconciliations background, plus limited exposure to transformation projects involving Oracle and BlackLine.',
    applicationAnswers: [
      {
        question: 'Why do you want to join Veran Performance?',
        answer:
          'I want to move closer to project delivery and away from BAU reporting, and Veran seems to offer that bridge into finance transformation consulting.',
      },
      {
        question: 'Describe a transformation project you have led.',
        answer:
          'I supported chart of accounts mapping and reconciliation design during a BlackLine rollout, coordinating workshops with finance managers from three divisions.',
      },
      {
        question: 'What are your notice period and salary expectations?',
        answer: 'I can start in one month and I am looking for around GBP 60k.',
      },
    ],
    screeningResult: {
      score: 'Partial',
      skillsMatch:
        'Relevant finance systems exposure, but depth appears weighted toward reporting support rather than end-to-end transformation delivery.',
      experienceRelevance:
        'Some overlap with finance change, though the application stops short of evidencing strong ownership of design decisions.',
      applicationQuality:
        'Concise and honest, but lacking detail on measurable outcomes and client-facing responsibilities.',
      concerns: [
        'Limited consulting track record.',
        'Project example suggests support capacity rather than lead analyst ownership.',
      ],
      reasoning:
        'Thomas could be viable for a junior-to-mid finance systems role, but the current application does not yet show enough evidence of requirements leadership or stakeholder challenge. The BlackLine example is relevant, though it reads more as coordination support than a central transformation role. Worth holding in screening rather than progressing immediately.',
      reviewedBy: 'Priya Mehta',
      timestamp: '2026-04-08T09:05:00.000Z',
    },
  },
  {
    id: 'cand-007',
    name: 'Sophie Linton',
    email: 'sophie.linton@gmail.com',
    role: 'SAP SuccessFactors Consultant',
    stage: 'Interview',
    appliedDate: '2026-03-25T10:34:00.000Z',
    cvSummary:
      'SuccessFactors consultant delivering Employee Central and Performance & Goals deployments, with prior in-house HRIS experience in a multinational engineering firm.',
    applicationAnswers: [
      {
        question: 'Why do you want to join Veran Performance?',
        answer:
          'I am looking for a specialist consultancy where HR transformation still feels close to the client problem. Veran’s blend of advisory and implementation is exactly that.',
      },
      {
        question: 'Describe a transformation project you have led.',
        answer:
          'I led the Employee Central data workstream for a pan-European rollout, aligning local HR data standards and coordinating cutover validation across six countries.',
      },
      {
        question: 'What are your notice period and salary expectations?',
        answer:
          'I have a six week notice period and would be comfortable around GBP 76k.',
      },
    ],
    screeningResult: {
      score: 'Strong',
      skillsMatch:
        'Strong SuccessFactors delivery credentials with adjacent HR operating model understanding.',
      experienceRelevance:
        'High relevance to Veran’s HR technology projects, especially in multi-country environments.',
      applicationQuality:
        'Well-evidenced and commercially realistic.',
      concerns: ['Notice period requires proactive planning.'],
      reasoning:
        'Sophie combines hands-on SuccessFactors delivery with enough HR process awareness to operate credibly in workshops, not just configuration sessions. Her cross-country data workstream example suggests she can cope with complexity and ambiguity, which matters in consulting.',
      reviewedBy: 'Hannah Sinclair',
      timestamp: '2026-04-04T16:27:00.000Z',
    },
    interviewSlot: interviewSlot(
      '19:meeting_MTc4YzQ5OTMtN2Q3Ni00ZDBmLTgzNDUtNWIxM2M1M2FkNzQ1',
      '2026-04-11T10:00:00.000Z',
      ['Amelia Foster', 'Priya Mehta'],
    ),
  },
  {
    id: 'cand-008',
    name: "Liam O'Connor",
    email: 'liam.oconnor@outlook.com',
    role: 'ServiceNow Consultant',
    stage: 'Interview',
    appliedDate: '2026-03-24T13:08:00.000Z',
    cvSummary:
      'ServiceNow HRSD consultant with experience in employee service portal design, workflow automation and knowledge base rationalisation for insurance and legal clients.',
    applicationAnswers: [
      {
        question: 'Why do you want to join Veran Performance?',
        answer:
          'I want to work with a consultancy that understands the people-process side of HR technology, not just ticket routing. Veran’s market position feels more specialist and credible.',
      },
      {
        question: 'Describe a transformation project you have led.',
        answer:
          'I led discovery and design for an employee service portal refresh, reducing duplicate case categories and redesigning triage routes for HR, payroll and IT requests.',
      },
      {
        question: 'What are your notice period and salary expectations?',
        answer:
          'I can join in four weeks and would expect GBP 74k to 78k.',
      },
    ],
    screeningResult: {
      score: 'Good',
      skillsMatch:
        'Relevant HRSD implementation experience with strong process thinking.',
      experienceRelevance:
        'Client examples map well to Veran’s operating model and service experience objectives.',
      applicationQuality:
        'Good balance of delivery detail and commercial awareness.',
      concerns: ['Most recent project was mid-market rather than enterprise scale.'],
      reasoning:
        'Liam is credible for a client-facing ServiceNow role because he talks about service taxonomy, triage design and user adoption rather than pure configuration. The scale is slightly lighter than some enterprise candidates, but the fit for a demo consultancy environment is still strong.',
      reviewedBy: 'Oliver Bennett',
      timestamp: '2026-04-04T11:03:00.000Z',
    },
    interviewSlot: interviewSlot(
      '19:meeting_NmUwNjBlM2YtOTI3NC00YjAxLTgyYTQtM2E1NGIxODg4Mjc4',
      '2026-04-11T14:30:00.000Z',
      ['James Cartwright', 'Oliver Bennett'],
    ),
  },
  {
    id: 'cand-009',
    name: 'Harriet Vaughan',
    email: 'harriet.vaughan@icloud.com',
    role: 'HR Transformation Lead',
    stage: 'Offer',
    appliedDate: '2026-03-18T09:48:00.000Z',
    cvSummary:
      'Experienced HR transformation leader with consulting and in-house background covering operating model redesign, vendor selection and implementation governance for FTSE 250 clients.',
    applicationAnswers: [
      {
        question: 'Why do you want to join Veran Performance?',
        answer:
          'The appeal is a specialist firm where senior people still deliver. I want a role where I can shape client outcomes rather than sit above delivery.',
      },
      {
        question: 'Describe a transformation project you have led.',
        answer:
          'I led the design authority for a global HR transformation across reward, talent and shared services, including the transition into a new managed service model.',
      },
      {
        question: 'What are your notice period and salary expectations?',
        answer:
          'I have a three month notice period but can support handover earlier. I am looking for GBP 95k plus bonus.',
      },
    ],
    screeningResult: {
      score: 'Strong',
      skillsMatch:
        'Excellent match across HR operating model, transformation governance and senior stakeholder engagement.',
      experienceRelevance:
        'Highly relevant consulting background with delivery at the right organisational scale.',
      applicationQuality:
        'Strong narrative and high confidence in leadership capability.',
      concerns: ['Long notice period will need managing.'],
      reasoning:
        'Harriet reads like a senior consultant who has been accountable for transformation outcomes, not only PMO governance. Her application shows operating model depth and board-level exposure, which is why she moved quickly through screening and interview.',
      reviewedBy: 'Amelia Foster',
      timestamp: '2026-03-20T12:20:00.000Z',
    },
  },
  {
    id: 'cand-010',
    name: 'Ben Atkinson',
    email: 'ben.atkinson@gmail.com',
    role: 'Finance Systems Analyst',
    stage: 'Offer',
    appliedDate: '2026-03-19T12:16:00.000Z',
    cvSummary:
      'Finance systems analyst with strong process mapping, reporting design and Oracle ERP support experience across shared services and acquisition integration programmes.',
    applicationAnswers: [
      {
        question: 'Why do you want to join Veran Performance?',
        answer:
          'I want to stay close to finance transformation but in a consulting environment where I can work across multiple clients rather than one internal roadmap.',
      },
      {
        question: 'Describe a transformation project you have led.',
        answer:
          'I was lead analyst for a post-acquisition finance harmonisation project, redesigning approval workflows and reporting requirements before Oracle configuration changes were delivered.',
      },
      {
        question: 'What are your notice period and salary expectations?',
        answer:
          'I have a one month notice period and would be looking for around GBP 66k.',
      },
    ],
    screeningResult: {
      score: 'Good',
      skillsMatch:
        'Strong fit for finance process analysis, reporting design and stakeholder workshops.',
      experienceRelevance:
        'Relevant cross-functional finance transformation experience with enough systems literacy to add value quickly.',
      applicationQuality:
        'Detailed and pragmatic application, particularly on process design.',
      concerns: ['Less depth in technical configuration, so role should stay analyst-focused.'],
      reasoning:
        'Ben has the kind of practical finance process and systems understanding that supports a consultancy delivery team well. He is strongest in analysis and design rather than deep ERP build, which matches the role as defined.',
      reviewedBy: 'James Cartwright',
      timestamp: '2026-03-22T14:08:00.000Z',
    },
  },
  {
    id: 'cand-011',
    name: 'Aisha Rahman',
    email: 'aisha.rahman@protonmail.com',
    role: 'Oracle HCM Specialist',
    stage: 'Rejected',
    appliedDate: '2026-03-27T16:11:00.000Z',
    cvSummary:
      'HRIS analyst with some Oracle support exposure and strong employee relations process knowledge, primarily from in-house roles in healthcare.',
    applicationAnswers: [
      {
        question: 'Why do you want to join Veran Performance?',
        answer:
          'I am looking to move into consultancy and build on my HR systems background with more varied client exposure.',
      },
      {
        question: 'Describe a transformation project you have led.',
        answer:
          'I supported the testing and training workstream for an Oracle HR self-service update, helping document defects and create manager guidance.',
      },
      {
        question: 'What are your notice period and salary expectations?',
        answer:
          'My notice period is four weeks and I would expect GBP 63k.',
      },
    ],
    screeningResult: {
      score: 'Weak',
      skillsMatch:
        'Limited Oracle HCM implementation depth relative to the role requirement.',
      experienceRelevance:
        'Some HR systems exposure, but examples remain operational and support-oriented.',
      applicationQuality:
        'Professional and honest, though evidence of direct solution ownership is missing.',
      concerns: [
        'No clear examples of leading Oracle design decisions.',
        'Consulting exposure is absent.',
      ],
      reasoning:
        'Aisha may suit a junior HRIS analyst role, but for this Oracle HCM specialist vacancy the gap is material. Her example centres on testing and training support rather than functional design, stakeholder leadership or integration work. The rejection is capability-based rather than quality-based.',
      reviewedBy: 'Priya Mehta',
      timestamp: '2026-04-02T10:56:00.000Z',
    },
    rejectionReason:
      'Rejected after screening because the application did not demonstrate enough Oracle HCM design and consulting experience for the specialist brief.',
  },
  {
    id: 'cand-012',
    name: 'George Holloway',
    email: 'george.holloway@gmail.com',
    role: 'SAP SuccessFactors Consultant',
    stage: 'Withdrawn',
    appliedDate: '2026-04-01T08:24:00.000Z',
    cvSummary:
      'SuccessFactors functional consultant with experience in recruiting and onboarding modules, plus previous internal HR operations experience in a consumer goods organisation.',
    applicationAnswers: [
      {
        question: 'Why do you want to join Veran Performance?',
        answer:
          'I like the idea of working in a specialist transformation firm where HR process design is valued alongside the platform work.',
      },
      {
        question: 'Describe a transformation project you have led.',
        answer:
          'I owned onboarding process mapping and SuccessFactors configuration coordination during a shared services simplification programme for a consumer business.',
      },
      {
        question: 'What are your notice period and salary expectations?',
        answer:
          'I am available in six weeks and I am targeting GBP 73k.',
      },
    ],
    withdrawalReason:
      'Candidate withdrew on 2026-04-08 after accepting another offer with a shorter commute.',
  },
]

export const CANDIDATES: Candidate[] = BASE_CANDIDATES.map(cloneCandidate)

export function getCandidates() {
  syncCandidatesFromStorage()
  return CANDIDATES
}

export function getOpenRoles() {
  syncOpenRolesFromStorage()
  return OPEN_ROLES
}

export function getCandidateById(id: string) {
  syncCandidatesFromStorage()
  return CANDIDATES.find((candidate) => candidate.id === id)
}

export function addCandidate(input: NewCandidateInput) {
  syncCandidatesFromStorage()
  const nextId = `cand-${String(CANDIDATES.length + 1).padStart(3, '0')}`
  const candidate: Candidate = {
    id: nextId,
    name: input.name,
    email: input.email,
    role: input.role,
    stage: 'Applied',
    appliedDate: new Date().toISOString(),
    cvSummary: input.cvSummary,
    applicationAnswers: input.applicationAnswers,
  }

  CANDIDATES.unshift(candidate)
  persistCandidates()

  return candidate
}

export function addOpenRole(input: NewOpenRoleInput) {
  syncOpenRolesFromStorage()
  const role: OpenRole = {
    id: `sage-role-${String(OPEN_ROLES.length + 1).padStart(3, '0')}`,
    title: input.title,
    community: input.community,
    location: input.location,
    employmentType: input.employmentType,
    salaryBand: input.salaryBand,
    source: 'Sage HR',
    jobDescription: input.jobDescription,
  }

  OPEN_ROLES.unshift(role)
  persistOpenRoles()

  return role
}

export function createOfflineScreeningResult(roleTitle: string): ScreeningResult {
  return {
    score: 'Good',
    skillsMatch:
      `${roleTitle} experience appears credible based on the submitted examples. The profile shows enough relevant transformation exposure to justify recruiter review.`,
    experienceRelevance:
      'The candidate has described work in change delivery, stakeholder engagement, and systems-related transformation. That background is relevant to Veran Performance’s consulting model.',
    applicationQuality:
      'The written answers are clear and professionally structured, with enough detail to support an initial screen.',
    concerns: [
      'Offline fallback result used because no Anthropic API key is configured.',
    ],
    reasoning:
      'This advisory assessment is generated from the built-in offline fallback used for demo mode. The application reads as a plausible match for a Veran consulting role, but a human recruiter should confirm delivery depth, client exposure, and role alignment before progressing the candidate.',
    timestamp: new Date().toISOString(),
  }
}
