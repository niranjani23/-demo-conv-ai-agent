import { Document } from 'flexsearch'
import type { DocChunk, SearchResult } from '../../types'
import { vectorSearch } from './vectorStore'

// ── FlexSearch in-memory index ────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const flexIndex = new (Document as any)({
  document: {
    id:    'id',
    index: ['text', 'domain', 'source'],
  },
  tokenize: 'forward',
})

// Called by upsertChunks() to keep the keyword index in sync with LanceDB
export async function syncIndex(chunks: DocChunk[]): Promise<void> {
  for (const chunk of chunks) {
    flexIndex.add(chunk)
  }
}

// ── hybridSearch ──────────────────────────────────────────────────────────────

export async function hybridSearch(
  query:   string,
  topK:    number,
  filter?: Record<string, string>
): Promise<SearchResult[]> {

  // Step 1: vector search — top 20 by cosine similarity
  const vectorResults = await vectorSearch(query, 20, filter)

  // Step 2: BM25 keyword search — top 20 by term frequency
  const flexResults = flexIndex.search(query, 20)
  // flexResults is Array<{ field, result: id[] }> — collect unique ids in rank order
  const keywordIds: string[] = []
  for (const fieldResult of flexResults) {
    for (const id of (fieldResult as any).result as string[]) {
      if (!keywordIds.includes(id)) keywordIds.push(id)
      if (keywordIds.length >= 20) break
    }
    if (keywordIds.length >= 20) break
  }

  // Step 3: Reciprocal Rank Fusion
  //   score = 1/(rank_vector + 60) + 1/(rank_keyword + 60)
  const scores = new Map<string, number>()

  vectorResults.forEach((r, rank) => {
    scores.set(r.chunk.id, (scores.get(r.chunk.id) ?? 0) + 1 / (rank + 60))
  })
  keywordIds.forEach((id, rank) => {
    scores.set(id, (scores.get(id) ?? 0) + 1 / (rank + 60))
  })

  // Step 4: sort by combined RRF score, return top topK
  const chunkById = new Map(vectorResults.map(r => [r.chunk.id, r.chunk]))

  return Array.from(scores.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, topK)
    .filter(([id]) => chunkById.has(id))       // only return chunks we have full data for
    .map(([id, score]) => ({ chunk: chunkById.get(id)!, score }))
}
