export async function GET() {
  return Response.json({ status: "ok", model: "claude-sonnet-4-5", framework: "mastra", mcp: true });
}
