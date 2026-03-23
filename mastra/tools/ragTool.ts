import { createTool }  from '@mastra/core/tools'
import { RAGInputSchema } from '../../types'
import { hybridSearch }   from '../../lib/rag/hybridSearch'
import { warmFlexIndex }  from '../../lib/rag/vectorStore'

export const ragTool = createTool({
  id:          'search_aws_certifications',
  description: `Search AWS AI Practitioner and ML Engineer certification knowledge base.
                Use for ANY question about exam domains, AWS services, study tips,
                certification concepts, SageMaker, Bedrock, or ML topics.`,
  inputSchema: RAGInputSchema,

  execute: async ({ query, certification, topK = 5 }) => {
    await warmFlexIndex()
    const filter: Record<string, string> = certification ? { certification } : {}
    const results = await hybridSearch(query, topK, filter)

    if (results.length === 0) {
      return { context: 'No relevant content found in the knowledge base.' }
    }

    const context = results
      .map(r => `[${r.chunk.source} | ${r.chunk.certification}]\n${r.chunk.text}`)
      .join('\n\n---\n\n')

    return { context }
  }
})
