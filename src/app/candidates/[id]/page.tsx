'use client'

import { use, useMemo } from 'react'

import CandidateDetail from '@/src/components/CandidateDetail'
import { getCandidateById } from '@/src/lib/mockData'

export default function CandidatePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const candidate = useMemo(() => getCandidateById(id), [id])

  if (!candidate) {
    return (
      <div className="px-8 py-10 text-sm text-slate-600">
        Candidate not found in the current demo session.
      </div>
    )
  }

  return <CandidateDetail candidate={candidate} />
}
