import * as lancedb from 'vectordb'
import { MetricType }  from 'vectordb'
import type { DocChunk, SearchResult } from '../../types'
import { embed }       from './embeddings'
import { syncIndex }   from './hybridSearch'

const DB_PATH    = './data/lance-db'
const TABLE_NAME = 'cert_chunks'

// ── LanceDB connection singleton ─────────────────────────────────────────────

let dbCache:    Awaited<ReturnType<typeof lancedb.connect>> | null = null
let tableCache: any | null = null

async function getTable() {
  if (!dbCache) {
    dbCache = await lancedb.connect(DB_PATH)
  }
  if (!tableCache) {
    const names = await dbCache.tableNames()
    if (names.includes(TABLE_NAME)) {
      tableCache = await dbCache.openTable(TABLE_NAME)
    }
  }
  return tableCache
}

// ── warmFlexIndex: loads persisted rows from LanceDB into FlexSearch ──────────

let flexWarmed = false
export async function warmFlexIndex(): Promise<void> {
  if (flexWarmed) return
  const table = await getTable()
  if (!table) return
  const rows: any[] = await table.search(new Array(384).fill(0)).limit(10000).execute()
  const chunks = rows.map(r => ({
    id:            r.id,
    text:          r.text,
    certification: r.certification,
    domain:        r.domain,
    source:        r.source,
    contentType:   r.contentType,
  }))
  await syncIndex(chunks)
  flexWarmed = true
}

// ── upsertChunks ─────────────────────────────────────────────────────────────

export async function upsertChunks(chunks: DocChunk[]): Promise<void> {
  if (!dbCache) dbCache = await lancedb.connect(DB_PATH)

  const rows = []
  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i]
    if (i % 10 === 0) {
      console.log(`Embedded ${i}/${chunks.length}: ${chunk.text.slice(0, 60)}`)
    }
    const vector = await embed(chunk.text)
    rows.push({
      id:          chunk.id,
      text:        chunk.text,
      vector,
      certification: chunk.certification,
      domain:      chunk.domain,
      source:      chunk.source,
      contentType: chunk.contentType,
    })
  }

  const names = await dbCache.tableNames()
  if (names.includes(TABLE_NAME)) {
    tableCache = await dbCache.openTable(TABLE_NAME)
    await tableCache.add(rows)
  } else {
    tableCache = await dbCache.createTable(TABLE_NAME, rows)
  }

  // Keep FlexSearch in sync
  await syncIndex(chunks)
}

// ── vectorSearch ─────────────────────────────────────────────────────────────

export async function vectorSearch(
  query:  string,
  topK:   number,
  filter?: Record<string, string>
): Promise<SearchResult[]> {
  const table = await getTable()
  if (!table) return []

  const queryVec = await embed(query)
  let q = table
    .search(queryVec)
    .metricType(MetricType.Cosine)
    .limit(topK)

  if (filter && Object.keys(filter).length > 0) {
    const clauses = Object.entries(filter)
      .map(([k, v]) => `${k} = '${v}'`)
      .join(' AND ')
    q = q.where(clauses)
  }

  const rows: any[] = await q.execute()

  return rows.map(row => ({
    chunk: {
      id:            row.id,
      text:          row.text,
      certification: row.certification,
      domain:        row.domain,
      source:        row.source,
      contentType:   row.contentType,
    },
    // _distance is cosine distance [0,2]; convert to similarity score [0,1]
    score: 1 - row._distance / 2,
  })).sort((a, b) => b.score - a.score)
}
