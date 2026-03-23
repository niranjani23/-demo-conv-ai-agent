import { z } from "zod";

// ── Zod input schemas (Mastra createTool uses these) ─────────────────────────

export const WeatherInputSchema = z.object({
  city:         z.string().describe("City name to get weather for"),
  country_code: z.string().optional().describe("ISO country code e.g. US"),
});

export const RAGInputSchema = z.object({
  query:         z.string().describe("Search query for AWS cert content"),
  certification: z
    .enum(["ai-practitioner", "ml-engineer", "both"])
    .optional()
    .describe("Filter by specific certification"),
  topK: z.number().optional().default(5).describe("Number of chunks to retrieve"),
});

export type WeatherInput = z.infer<typeof WeatherInputSchema>;
export type RAGInput     = z.infer<typeof RAGInputSchema>;

// ── RAG system interfaces ─────────────────────────────────────────────────────

export interface DocChunk {
  id:            string;
  text:          string;
  embedding?:    number[];
  certification: "ai-practitioner" | "ml-engineer" | "both";
  domain:        string;
  source:        string;
  contentType:   "concept" | "practice-question" | "comparison";
}

export interface SearchResult {
  chunk: DocChunk;
  score: number;
}

// ── Weather result ────────────────────────────────────────────────────────────

export interface WeatherData {
  city:        string;
  country:     string;
  temperature: number;
  unit:        string;
  condition:   string;
  humidity:    number;
  windSpeed:   number;
}
