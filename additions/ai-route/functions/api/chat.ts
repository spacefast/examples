// POST /api/chat streams a model's answer back as plain text.
//
// This is a Functions route: a file in functions/ answers at its path, and only
// the methods it exports. Install the AI SDK first:
//   npm install ai @ai-sdk/openai
// Then store the key as a Space variable, out of your shell history:
//   printf %s "$OPENAI_API_KEY" | sf env set OPENAI_API_KEY --value-from-stdin
import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";

type Env = { OPENAI_API_KEY?: string };

export async function POST(request: Request, { env }: { env: Env }): Promise<Response> {
  if (!env.OPENAI_API_KEY) {
    return Response.json({ error: "Set OPENAI_API_KEY with sf env set." }, { status: 500 });
  }
  const body: unknown = await request.json().catch(() => null);
  const prompt =
    body && typeof body === "object" && "prompt" in body && typeof body.prompt === "string"
      ? body.prompt.slice(0, 4000)
      : "";
  if (!prompt) {
    return Response.json({ error: 'Send JSON like { "prompt": "Hi" }.' }, { status: 400 });
  }
  const openai = createOpenAI({ apiKey: env.OPENAI_API_KEY });
  const result = streamText({ model: openai("gpt-5-mini"), prompt });
  return result.toTextStreamResponse();
}
