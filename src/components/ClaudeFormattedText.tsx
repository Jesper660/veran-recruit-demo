'use client'

import type { ReactNode } from 'react'

interface ClaudeFormattedTextProps {
  content: string
}

function renderInlineFormatting(text: string) {
  const tokenPattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*)/g
  const parts = text.split(tokenPattern).filter(Boolean)

  return parts.map((part, index) => {
    if (/^`[^`]+`$/.test(part)) {
      return (
        <code
          key={`${part}-${index}`}
          className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[0.9em] text-slate-800"
        >
          {part.slice(1, -1)}
        </code>
      )
    }

    if (/^\*\*[^*]+\*\*$/.test(part)) {
      return (
        <strong key={`${part}-${index}`} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      )
    }

    if (/^\*[^*\n]+\*$/.test(part)) {
      return (
        <em key={`${part}-${index}`} className="italic">
          {part.slice(1, -1)}
        </em>
      )
    }

    return <span key={`${part}-${index}`}>{part}</span>
  })
}

export default function ClaudeFormattedText({
  content,
}: ClaudeFormattedTextProps) {
  const lines = content.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let bulletItems: string[] = []
  let numberedItems: string[] = []

  function flushBullets() {
    if (!bulletItems.length) {
      return
    }

    blocks.push(
      <ul key={`bullets-${blocks.length}`} className="list-disc space-y-1.5 pl-5">
        {bulletItems.map((item, index) => (
          <li key={`${item}-${index}`}>{renderInlineFormatting(item)}</li>
        ))}
      </ul>,
    )

    bulletItems = []
  }

  function flushNumbered() {
    if (!numberedItems.length) {
      return
    }

    blocks.push(
      <ol key={`numbered-${blocks.length}`} className="list-decimal space-y-1.5 pl-5">
        {numberedItems.map((item, index) => (
          <li key={`${item}-${index}`}>{renderInlineFormatting(item)}</li>
        ))}
      </ol>,
    )

    numberedItems = []
  }

  function flushLists() {
    flushBullets()
    flushNumbered()
  }

  lines.forEach((line) => {
    const trimmed = line.trim()

    if (!trimmed) {
      flushLists()
      return
    }

    if (/^-{3,}$/.test(trimmed)) {
      flushLists()
      blocks.push(
        <hr key={`divider-${blocks.length}`} className="border-slate-200" />,
      )
      return
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      flushNumbered()
      bulletItems.push(trimmed.slice(2))
      return
    }

    if (/^\d+\.\s/.test(trimmed)) {
      flushBullets()
      numberedItems.push(trimmed.replace(/^\d+\.\s/, ''))
      return
    }

    flushLists()

    if (trimmed.startsWith('#### ')) {
      blocks.push(
        <h4
          key={`heading-4-${blocks.length}`}
          className="text-sm font-semibold text-slate-900"
        >
          {renderInlineFormatting(trimmed.slice(5))}
        </h4>,
      )
      return
    }

    if (trimmed.startsWith('### ')) {
      blocks.push(
        <h3
          key={`heading-3-${blocks.length}`}
          className="text-base font-semibold text-slate-900"
        >
          {renderInlineFormatting(trimmed.slice(4))}
        </h3>,
      )
      return
    }

    if (trimmed.startsWith('## ')) {
      blocks.push(
        <h2
          key={`heading-2-${blocks.length}`}
          className="text-lg font-semibold text-slate-900"
        >
          {renderInlineFormatting(trimmed.slice(3))}
        </h2>,
      )
      return
    }

    if (trimmed.startsWith('# ')) {
      blocks.push(
        <h1
          key={`heading-1-${blocks.length}`}
          className="text-xl font-semibold text-slate-900"
        >
          {renderInlineFormatting(trimmed.slice(2))}
        </h1>,
      )
      return
    }

    blocks.push(
      <p key={`paragraph-${blocks.length}`} className="leading-7">
        {renderInlineFormatting(trimmed)}
      </p>,
    )
  })

  flushLists()

  return <div className="space-y-3">{blocks}</div>
}
