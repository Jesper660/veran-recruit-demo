import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import DemoBanner from '@/src/components/DemoBanner'
import Sidebar from '@/src/components/Sidebar'

import './globals.css'

export const metadata: Metadata = {
  title: 'Veran Recruit',
  description: 'Internal recruitment operations demo for Veran Performance.',
}

export default function RootLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-[#f4f6f3] text-slate-900 antialiased">
        <DemoBanner />
        <div className="flex min-h-screen pt-11">
          <Sidebar />
          <main className="min-w-0 flex-1 bg-white">{children}</main>
        </div>
      </body>
    </html>
  )
}
