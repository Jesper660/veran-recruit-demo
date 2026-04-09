'use client'

import { useState } from 'react'
import { MessageSquareText, Search } from 'lucide-react'
import { usePathname } from 'next/navigation'

import ChatPanel from './ChatPanel'

const pageTitles: Record<string, string> = {
  '/': 'Recruitment Pipeline',
  '/apply': 'New Application',
}

function getPageTitle(pathname: string) {
  if (pageTitles[pathname]) {
    return pageTitles[pathname]
  }

  if (pathname.startsWith('/candidates/')) {
    return 'Candidate Profile'
  }

  if (pathname.startsWith('/candidates')) {
    return 'Candidates'
  }

  if (pathname.startsWith('/roles')) {
    return 'Roles'
  }

  if (pathname.startsWith('/reports')) {
    return 'Reports'
  }

  if (pathname.startsWith('/settings')) {
    return 'Settings'
  }

  return 'Veran Recruit'
}

interface TopBarProps {
  pipelineContext?: string
}

export default function TopBar({
  pipelineContext = 'Pipeline context is not available on this screen.',
}: TopBarProps) {
  const pathname = usePathname()
  const pageTitle = getPageTitle(pathname)
  const [isChatOpen, setIsChatOpen] = useState(false)

  return (
    <>
      <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-8 py-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {pageTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Internal hiring operations for Veran Performance.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              placeholder="Search candidates, roles, notes"
              className="h-10 w-72 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-4 text-sm text-slate-700 outline-none transition focus:border-slate-300 focus:bg-white"
            />
          </label>
          <button
            type="button"
            onClick={() => setIsChatOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <MessageSquareText className="h-4 w-4" />
            Ask Claude
          </button>
        </div>
      </header>

      <ChatPanel
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        pipelineContext={pipelineContext}
      />
    </>
  )
}
