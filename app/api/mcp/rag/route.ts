export const runtime = 'nodejs'
import { NextRequest }  from 'next/server'
import { hybridSearch } from '@/lib/rag/hybridSearch'
import { warmFlexIndex } from '@/lib/rag/vectorStore'

export async function POST(req: NextRequest) {
  const { method, params } = await req.json()

  // ── MCP: initialize handshake ──
  if (method === 'initialize') {
    return Response.json({
      protocolVersion: '2024-11-05',
      capabilities:    { tools: {} },
      serverInfo:      { name: 'aws-cert-rag', version: '1.0.0' }
    })
  }

  // ── MCP: list available tools ──
  if (method === 'tools/list') {
    return Response.json({
      tools: [{
        name:        'search_aws_certifications',
        description: 'Search AWS AI Practitioner and ML Engineer certification knowledge base. ' +
                     'Use for any question about exam domains, AWS services, ' +
                     'study tips, or certification concepts.',
        inputSchema: {
          type:       'object',
          properties: {
            query: {
              type:        'string',
              description: 'Search query'
            },
            certification: {
              type:        'string',
              enum:        ['ai-practitioner', 'ml-engineer', 'both'],
              description: 'Filter by certification'
            },
            topK: {
              type:        'number',
              description: 'Number of chunks to return',
              default:     5
            }
          },
          required: ['query']
        }
      }]
    })
  }

  // ── MCP: execute a tool call ──
  if (method === 'tools/call') {
    await warmFlexIndex()
    const { name, arguments: args } = params

    if (name === 'search_aws_certifications') {
      const results = await hybridSearch(
        args.query,
        args.topK ?? 5,
        args.certification
          ? { certification: args.certification }
          : {}
      )
      const context = results
        .map(r =>
          `[${r.chunk.source} | ${r.chunk.certification}]\n${r.chunk.text}`
        )
        .join('\n\n---\n\n')

      return Response.json({
        content: [{ type: 'text', text: context }]
      })
    }
  }

  return Response.json({ error: 'Unknown method' }, { status: 400 })
}
