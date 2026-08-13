import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { getChatModel } from "@/lib/ai";
import { brand } from "@/lib/brand";

export const maxDuration = 60;

export async function POST(req: Request) {
  const body = (await req.json()) as {
    messages?: UIMessage[];
    systemPrompt?: string;
  };

  const messages = body.messages ?? [];
  if (messages.length === 0) {
    return Response.json({ error: "messages are required" }, { status: 400 });
  }

  try {
    const result = streamText({
      model: getChatModel(),
      system:
        body.systemPrompt?.trim() ||
        `You are Lana, a custom AI agent powered by ${brand.modelName}. Be useful, precise, and honest.`,
      messages: await convertToModelMessages(messages),
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Chat failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
