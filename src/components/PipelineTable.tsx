'use client'

import Link from 'next/link'
import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronRight } from 'lucide-react'

import type { Candidate, CandidateStage } from '@/src/lib/types'

interface PipelineTableProps {
  candidates: Candidate[]
  isLoading?: boolean
}

const stageStyles: Record<CandidateStage, string> = {
  Applied: 'bg-slate-100 text-slate-700',
  Screening: 'bg-blue-100 text-blue-700',
  Interview: 'bg-violet-100 text-violet-700',
  Offer: 'bg-emerald-100 text-emerald-700',
  Rejected: 'bg-red-100 text-red-700',
  Withdrawn: 'bg-slate-200 text-slate-600',
}

function formatAppliedDate(dateString: string) {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateString))
}

function getDaysInStage(dateString: string) {
  const diffMs = Date.now() - new Date(dateString).getTime()
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)))
}

function anonymiseCandidate(candidateId: string) {
  const numericPart = candidateId.replace(/\D/g, '').padStart(3, '0')
  return `Candidate #${numericPart.slice(-3)}`
}

export default function PipelineTable({
  candidates,
  isLoading = false,
}: PipelineTableProps) {
  const router = useRouter()
  const sortedCandidates = useMemo(
    () =>
      [...candidates].sort(
        (left, right) =>
          new Date(right.appliedDate).getTime() - new Date(left.appliedDate).getTime(),
      ),
    [candidates],
  )

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-14 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
      </div>
    )
  }

  if (candidates.length === 0) {
    return (
      <div className="px-6 py-12 text-center text-sm text-slate-500">
        No candidates found in the pipeline.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr className="text-left text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
            <th className="px-6 py-4">Candidate</th>
            <th className="px-6 py-4">Role</th>
            <th className="px-6 py-4">Applied</th>
            <th className="px-6 py-4">Stage</th>
            <th className="px-6 py-4">AI Score</th>
            <th className="px-6 py-4">Days in Stage</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {sortedCandidates.map((candidate) => (
            <tr
              key={candidate.id}
              onClick={() => router.push(`/candidates/${candidate.id}`)}
              className="cursor-pointer transition hover:bg-[#f7faf7]"
            >
              <td className="px-6 py-4">
                <div className="font-medium text-slate-900">
                  {anonymiseCandidate(candidate.id)}
                </div>
                <div className="mt-1 text-sm text-slate-500">{candidate.email}</div>
              </td>
              <td className="px-6 py-4 text-sm text-slate-700">{candidate.role}</td>
              <td className="px-6 py-4 text-sm text-slate-600">
                {formatAppliedDate(candidate.appliedDate)}
              </td>
              <td className="px-6 py-4">
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${stageStyles[candidate.stage]}`}
                >
                  {candidate.stage}
                </span>
              </td>
              <td className="px-6 py-4 text-sm text-slate-700">
                {candidate.screeningResult?.score ?? 'Pending'}
              </td>
              <td className="px-6 py-4 text-sm text-slate-600">
                {getDaysInStage(candidate.appliedDate)} days
              </td>
              <td className="px-6 py-4 text-right">
                <Link
                  href={`/candidates/${candidate.id}`}
                  onClick={(event) => event.stopPropagation()}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-[#1f6b35] transition hover:bg-[#eff7f1]"
                >
                  View
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
