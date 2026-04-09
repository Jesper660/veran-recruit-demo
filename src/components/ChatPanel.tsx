'use client'

import { useEffect, useRef, useState } from 'react'
import { MessageSquareText, Send, X } from 'lucide-react'

import ClaudeFormattedText from './ClaudeFormattedText'

interface ChatPanelProps {
  isOpen: boolean
  onClose: () => void
  pipelineContext: string
}

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
}

const suggestedPrompts = [
  'What does our pipeline look like this week?',
  'Draft a rejection email for a candidate at screening stage',
  'Which open roles do we have in Sage HR?',
  'How many candidates are at interview stage?',
]

export default function ChatPanel({
  isOpen,
  onClose,
  pipelineContext,
}: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [draft, setDraft] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  async function sendMessage(message: string) {
    const trimmedMessage = message.trim()

    if (!trimmedMessage || isLoading) {
      return
    }

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmedMessage,
    }
    const assistantMessageId = `assistant-${Date.now()}`

    setMessages((current) => [
      ...current,
      userMessage,
      { id: assistantMessageId, role: 'assistant', content: '' },
    ])
    setDraft('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: trimmedMessage,
          pipelineContext,
        }),
      })

      if (!response.ok || !response.body) {
        throw new Error(await response.text())
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let accumulated = ''

      while (true) {
        const { done, value } = await reader.read()

        if (done) {
          break
        }

        accumulated += decoder.decode(value, { stream: true })

        setMessages((current) =>
          current.map((entry) =>
            entry.id === assistantMessageId
              ? { ...entry, content: accumulated }
              : entry,
          ),
        )
      }
    } catch (error) {
      const content =
        error instanceof Error ? error.message : 'Chat request failed.'

      setMessages((current) =>
        current.map((entry) =>
          entry.id === assistantMessageId ? { ...entry, content } : entry,
        ),
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-slate-900/25 transition ${
          isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
      />
      <aside
        className={`fixed right-0 top-0 z-50 flex h-screen w-full max-w-[460px] flex-col border-l border-slate-200 bg-white shadow-2xl transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <MessageSquareText className="h-4 w-4" />
              Claude Assistant
            </div>
            <h2 className="mt-2 text-xl font-semibold text-slate-900">
              Ask Claude
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-slate-200 bg-slate-50 px-6 py-4 text-sm leading-6 text-slate-600">
          <p className="font-medium text-slate-800">Architecture note</p>
          <p className="mt-1">
            In production, responses are powered by Claude connected to 3 MCP
            servers: Recruitment DB, Sage HR, and Microsoft Graph.
          </p>
        </div>

        <div className="border-b border-slate-200 px-6 py-4">
          <div className="flex flex-wrap gap-2">
            {suggestedPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => {
                  void sendMessage(prompt)
                }}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {messages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm leading-6 text-slate-600">
              Ask Claude for a pipeline summary, a draft email, or an explanation
              of which MCP server would be used for a recruitment action.
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`rounded-2xl px-4 py-3 text-sm leading-7 ${
                    message.role === 'user'
                      ? 'ml-8 bg-[#1f6b35] text-white'
                      : 'mr-8 border border-slate-200 bg-slate-50 text-slate-700'
                  }`}
                >
                  {message.role === 'assistant'
                    ? (
                      <ClaudeFormattedText
                        content={message.content || (isLoading ? 'Thinking...' : '')}
                      />
                    )
                    : message.content}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault()
            void sendMessage(draft)
          }}
          className="border-t border-slate-200 px-6 py-4"
        >
          <div className="flex items-end gap-3">
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              rows={3}
              placeholder="Ask Claude about the pipeline, roles, or recruitment actions"
              className="min-h-[88px] flex-1 resize-none rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-slate-300"
            />
            <button
              type="submit"
              disabled={!draft.trim() || isLoading}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </aside>
    </>
  )
}
