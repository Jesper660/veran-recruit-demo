'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  BriefcaseBusiness,
  FileText,
  Home,
  Settings,
  Users,
} from 'lucide-react'

const navItems = [
  { href: '/', label: 'Pipeline', icon: Home },
  { href: '/candidates', label: 'Candidates', icon: Users },
  { href: '/roles', label: 'Roles', icon: BriefcaseBusiness },
  { href: '/reports', label: 'Reports', icon: FileText },
  { href: '/settings', label: 'Settings', icon: Settings },
]

const mcpServers = ['Recruitment', 'Sage HR', 'Graph']

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="flex w-[220px] shrink-0 flex-col border-r border-[#27432d] bg-[#1a2e1e] text-[#eef5ef]">
      <div className="border-b border-[#27432d] px-6 py-6">
        <div className="text-xs font-medium uppercase tracking-[0.24em] text-[#9db7a0]">
          Veran Performance
        </div>
        <div className="mt-2 text-2xl font-semibold tracking-tight text-white">
          Veran Recruit
        </div>
      </div>

      <nav className="flex-1 px-3 py-5">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(`${item.href}/`)
            const Icon = item.icon

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#c7e3c0] text-[#17331d]'
                      : 'text-[#d7e3d8] hover:bg-[#223a27] hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="border-t border-[#27432d] px-4 py-5">
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9db7a0]">
          MCP Status
        </div>
        <div className="mt-3 space-y-2">
          {mcpServers.map((server) => (
            <div
              key={server}
              className="flex items-center justify-between rounded-xl border border-[#2d4a33] bg-[#213726] px-3 py-2"
            >
              <span className="text-sm text-[#edf4ed]">{server}</span>
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-pulse rounded-full bg-[#7fe08f] opacity-50" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#7fe08f]" />
              </span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  )
}
