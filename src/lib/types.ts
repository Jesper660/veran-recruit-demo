export type CandidateStage =
  | 'Applied'
  | 'Screening'
  | 'Interview'
  | 'Offer'
  | 'Rejected'
  | 'Withdrawn'

export type ScreeningScore = 'Strong' | 'Good' | 'Partial' | 'Weak'

export interface ScreeningResult {
  score: ScreeningScore
  skillsMatch: string
  experienceRelevance: string
  applicationQuality: string
  concerns: string[]
  reasoning: string
  reviewedBy?: string
  overrideReason?: string
  timestamp: string
}

export interface CandidateAnswer {
  question: string
  answer: string
}

export interface Candidate {
  id: string
  name: string
  email: string
  role: string
  stage: CandidateStage
  appliedDate: string
  cvSummary: string
  applicationAnswers: CandidateAnswer[]
  screeningResult?: ScreeningResult
  interviewSlot?: InterviewSlot
  rejectionReason?: string
  withdrawalReason?: string
}

export interface InterviewSlot {
  id: string
  datetime: string
  interviewers: string[]
  teamsLink: string
  status: string
}

export interface McpCall {
  server: 'recruitment' | 'sage' | 'graph'
  tool: string
  input: string
  output: string
  durationMs: number
  timestamp: string
}

export interface NewCandidateInput {
  name: string
  email: string
  role: string
  cvSummary: string
  applicationAnswers: CandidateAnswer[]
}

export interface TalentSearchResult {
  candidate: Candidate
  relevanceScore: number
  matchedSkills: string[]
  yearsExperienceEstimate: number | null
  summary: string
}

export interface NewOpenRoleInput {
  title: string
  community: 'DEA' | 'FINANCE' | 'HR' | 'CHANGE' | 'DELIVERY'
  location: string
  employmentType: string
  salaryBand: string
  jobDescription: string
}
