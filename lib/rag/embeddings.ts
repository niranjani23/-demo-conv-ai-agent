let pipelineCache: any = null

export async function embed(text: string): Promise<number[]> {
  if (!pipelineCache) {
    const { pipeline } = await import('@xenova/transformers')
    pipelineCache = await pipeline('feature-extraction',
                                   'Xenova/all-MiniLM-L6-v2')
  }
  const out = await pipelineCache(text, {
    pooling: 'mean', normalize: true
  })
  return Array.from(out.data) as number[]
}
