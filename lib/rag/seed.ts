import fs   from 'fs'
import path from 'path'
import { v4 as uuid } from 'uuid'
import { upsertChunks } from './vectorStore'
import type { DocChunk } from '../../types'

const CORPUS_DIR = path.join(process.cwd(), 'data/corpus')

function detectCert(filename: string): DocChunk['certification'] {
  if (filename.includes('ai-practitioner')) return 'ai-practitioner'
  if (filename.includes('ml-engineer'))     return 'ml-engineer'
  return 'both'
}

function chunkText(text: string, maxChars = 500): string[] {
  const paragraphs = text.split(/\n\n+/).filter(p => p.trim())
  const chunks: string[] = []
  let current = ''
  for (const para of paragraphs) {
    if (current.length + para.length > maxChars && current) {
      chunks.push(current.trim())
      current = ''
    }
    current += para + '\n\n'
  }
  if (current.trim()) chunks.push(current.trim())
  return chunks
}

async function seed() {
  const files = fs.readdirSync(CORPUS_DIR)
                  .filter(f => f.endsWith('.txt'))

  for (const file of files) {
    const text   = fs.readFileSync(path.join(CORPUS_DIR, file), 'utf-8')
    const chunks = chunkText(text)

    const docChunks: DocChunk[] = chunks.map(text => ({
      id:            uuid(),
      text,
      certification: detectCert(file),
      domain:        'general',
      source:        file,
      contentType:   'concept'
    }))

    await upsertChunks(docChunks)
    console.log(`Seeded ${docChunks.length} chunks from ${file}`)
  }
  console.log('Seeding complete.')
}

seed().catch(console.error)
