import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

interface ChatRequestBody {
  message: string
  pipelineContext: string
}

export async function POST(request: Request) {
  const body = (await request.json()) as ChatRequestBody
  const encoder = new TextEncoder()

  if (!process.env.ANTHROPIC_API_KEY) {
    const offlineText = `Demo mode summary: ${body.pipelineContext} If this were a live action, I would explain the architecture and point to the relevant MCP server and tool, such as Recruitment DB for pipeline lookups, Sage HR for open roles, or Microsoft Graph for scheduling and email orchestration.`

    return new Response(
      new ReadableStream({
        async start(controller) {
          const chunks = offlineText.match(/.{1,18}(\s|$)/g) ?? [offlineText]

          for (const chunk of chunks) {
            controller.enqueue(encoder.encode(chunk))
            await new Promise((resolve) => setTimeout(resolve, 35))
          }

          controller.close()
        },
      }),
      {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'no-cache',
        },
      },
    )
  }

  try {
    const response = await anthropic.messages.create({
      model: process.env.ANTHROPIC_MODEL ?? 'claude-sonnet-4-20250514',
      max_tokens: 900,
      temperature: 0.4,
      system: `You are a recruitment assistant for Veran Performance. You have access to the candidate pipeline and can help with scheduling, drafting emails, and reporting. The current pipeline data is: ${body.pipelineContext}. When the user asks to perform an action (schedule interview, send email, etc), describe what you would do and which MCP server you would call, but note that in this demo environment you are showing the architecture rather than executing live. Be specific about tool names and server names.`,
      messages: [
        {
          role: 'user',
          content: body.message,
        },
      ],
    })

    const text = response.content
      .filter((item) => item.type === 'text')
      .map((item) => item.text)
      .join('')

    const stream = new ReadableStream({
      async start(controller) {
        const chunks = text.match(/.{1,18}(\s|$)/g) ?? [text]

        for (const chunk of chunks) {
          controller.enqueue(encoder.encode(chunk))
          await new Promise((resolve) => setTimeout(resolve, 35))
        }

        controller.close()
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
      },
    })
  } catch (error) {
    return new Response(
      error instanceof Error ? error.message : 'Claude chat failed.',
      { status: 500 },
    )
  }
}
