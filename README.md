# AWS Cert Agent — Mastra + MCP

An AI-powered study assistant for the AWS AI Practitioner (AIF-C01) and ML Engineer Associate (MLA-C01) certifications, built with Mastra agent orchestration, hybrid RAG search, and live weather via a custom tool.

**Live demo:** _add your Vercel URL here after deployment_

---

## Architecture

```
Browser
  └─> /api/chat  (Next.js Route Handler)
        └─> Mastra Agent  (claude-sonnet-4-5)
              ├─> search_aws_certifications (ragTool)
              │     └─> hybridSearch
              │           ├─> BM25 keyword search  (FlexSearch)
              │           ├─> Vector cosine search (vectordb / LanceDB)
              │           └─> Reciprocal Rank Fusion (RRF)
              │                 └─> Xenova/all-MiniLM-L6-v2 embeddings
              └─> get_weather (weatherTool)
                    └─> Open-Meteo API (free, no key required)

/api/mcp/rag  — MCP-compatible endpoint (tools/list + tools/call)
               kept for external MCP client integrations
```

---

## Extending the Agent

### Adding a new tool (one line)
```ts
// mastra/agents/certAgent.ts
tools: { search_aws_certifications: ragTool, get_weather: weatherTool, calculate: calculatorTool }
```

### Adding a new MCP server (one config entry)
```ts
// mastra/agents/certAgent.ts  (if using MCPClient)
servers: {
  ragSearch: { url: new URL('...'), type: 'http' },
  webSearch: { url: new URL('https://...'), type: 'http' },
}
```

### Adding a new agent (one line)
```ts
// mastra/index.ts
export const mastra = new Mastra({ agents: { certAgent, researchAgent } })
```

---

## Local Setup

```bash
git clone <repo-url>
cd demo-conv-ai-agent
npm install

# Create .env.local
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env.local

# Embed corpus into vector DB (runs once; DB is committed to git)
npm run seed

# Start dev server
npm run dev
# Open http://localhost:3000
```

---

## Deploying to Vercel

1. Push to GitHub
2. Import project in Vercel dashboard
3. Add environment variables under **Settings → Environment Variables**:

   | Variable | Value |
   |---|---|
   | `ANTHROPIC_API_KEY` | `sk-ant-api03-...` |

4. Deploy — the committed `data/lance-db` ships with the build, no re-seeding needed

> **Note:** `RAG_MCP_URL` is not required for production. The RAG search runs as a direct
> Mastra tool (not via MCP HTTP), so the only required secret is `ANTHROPIC_API_KEY`.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Agent orchestration | [Mastra](https://mastra.ai) |
| LLM | Anthropic `claude-sonnet-4-5` |
| Vector store | `vectordb` (LanceDB bindings) — **not** `lancedb@0.0.1` which is an empty stub |
| Keyword search | [FlexSearch](https://github.com/nextapps-de/flexsearch) (BM25) |
| Embeddings | `Xenova/all-MiniLM-L6-v2` (runs locally, no API key needed) |
| Hybrid search fusion | Reciprocal Rank Fusion (RRF) |
| Weather API | [Open-Meteo](https://open-meteo.com) (free, no key) |
| Framework | Next.js 16 (App Router) |
| Deployment | Vercel |
| UI | React 19 + Tailwind CSS v4 |

---

## Corpus Sources

The RAG knowledge base (`data/corpus/`) was compiled from:

- [AWS Certified AI Practitioner — Exam Guide](https://aws.amazon.com/certification/certified-ai-practitioner/)
- [Amazon Bedrock — FAQs](https://aws.amazon.com/bedrock/faqs/)
- [AWS Certified ML Engineer Associate — Exam Guide](https://aws.amazon.com/certification/certified-machine-learning-engineer-associate/)
- [Amazon SageMaker — Getting Started](https://aws.amazon.com/sagemaker/getting-started/)
- [AWS Machine Learning — Services Overview](https://aws.amazon.com/machine-learning/)

120 chunks embedded with `all-MiniLM-L6-v2` (384-dim vectors), searched via hybrid BM25 + cosine with RRF fusion.

---

## Demo Test Queries

| # | Query | Expected |
|---|---|---|
| 1 | _What are the five domains of the AWS AI Practitioner exam?_ | All 5 domains with % weightings |
| 2 | _What does Domain 1 of the ML Engineer Associate exam cover?_ | Data Preparation, 28%, key services |
| 3 | _What is Amazon Bedrock and how is it tested differently in AI Practitioner vs ML Engineer?_ | Cross-corpus comparison |
| 4 | _What is the weather in London right now?_ | Live temperature + conditions |
| 5 | _What was the first certification question I asked about?_ | Recalls from thread memory |
