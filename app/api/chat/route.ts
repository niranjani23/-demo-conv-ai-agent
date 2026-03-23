export const runtime = 'nodejs'
import { NextRequest }              from 'next/server'
import { createTextStreamResponse } from 'ai'
import { mastra }                   from '@/mastra'

export async function POST(req: NextRequest) {
  try {
    const { messages, userId } = await req.json()

    const agent  = mastra.getAgent('certAgent')
    const stream = await agent.stream(messages, {
      memory: {
        thread:   userId ?? 'default-thread',
        resource: 'aws-cert-agent',
      },
    })

    // MastraModelOutput.textStream is a Node.js ReadableStream<string>.
    // Cast to the DOM ReadableStream type that createTextStreamResponse expects.
    return createTextStreamResponse({
      textStream: stream.textStream as unknown as ReadableStream<string>,
    })

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    console.error('[/api/chat error]', message)
    return Response.json({ error: message }, { status: 500 })
  }
}
