import { Mastra }    from '@mastra/core'
import { certAgent } from './agents/certAgent'

export const mastra = new Mastra({
  agents: { certAgent },
})
