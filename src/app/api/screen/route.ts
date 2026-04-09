import Anthropic from '@anthropic-ai/sdk'
import { NextResponse } from 'next/server'

import { createOfflineScreeningResult } from '@/src/lib/mockData'
import type { CandidateAnswer, ScreeningResult } from '@/src/lib/types'

interface ScreenRequestBody {
  cvSummary: string
  applicationAnswers: CandidateAnswer[]
  roleTitle: string
}

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

const systemPrompt =
  'You are a specialist recruitment screener for Veran Performance, a UK HR and Finance cloud transformation consultancy. Veran hires consultants across HR transformation, finance transformation, change management, ServiceNow, Oracle, SAP, and Workday. Evaluate the candidate fairly based only on demonstrable skills and experience. Never comment on or infer protected characteristics. Return a JSON object with exactly these fields: score (one of: Strong, Good, Partial, Weak), skillsMatch (2-3 sentences), experienceRelevance (2-3 sentences), applicationQuality (1-2 sentences assessing the written answers), concerns (array of up to 3 short strings, empty array if none), reasoning (3-4 sentence overall summary).'

function buildUserPrompt(body: ScreenRequestBody) {
  return [
    `Role title: ${body.roleTitle}`,
    `CV summary: ${body.cvSummary}`,
    `Application answers: ${JSON.stringify(body.applicationAnswers)}`,
  ].join('\n')
}

export async function POST(request: Request) {
  const startedAt = Date.now()
  const body = (await request.json()) as ScreenRequestBody

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({
      result: createOfflineScreeningResult(body.roleTitle),
      durationMs: Date.now() - startedAt,
      offline: true,
    })
  }

  try {
    const message = await anthropic.messages.create({
      model: process.env.ANTHROPIC_MODEL ?? 'claude-sonnet-4-20250514',
      max_tokens: 900,
      temperature: 0.2,
      system: `${systemPrompt} Return valid JSON only with no markdown fences.`,
      messages: [
        {
          role: 'user',
          content: buildUserPrompt(body),
        },
      ],
    })

    const textBlock = message.content.find((item) => item.type === 'text')

    if (!textBlock || textBlock.type !== 'text') {
      return new NextResponse('Anthropic response did not include text.', {
        status: 500,
      })
    }

    const parsed = JSON.parse(textBlock.text) as Omit<ScreeningResult, 'timestamp'> & {
      timestamp?: string
    }

    const result: ScreeningResult = {
      ...parsed,
      concerns: Array.isArray(parsed.concerns) ? parsed.concerns.slice(0, 3) : [],
      timestamp: parsed.timestamp ?? new Date().toISOString(),
    }

    return NextResponse.json({
      result,
      durationMs: Date.now() - startedAt,
    })
  } catch (error) {
    return new NextResponse(
      error instanceof Error ? error.message : 'Anthropic screening failed.',
      { status: 500 },
    )
  }
}
