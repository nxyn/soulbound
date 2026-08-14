import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { getChatModel } from "@/lib/ai";
import { lanaIdentityPrompt } from "@/lib/brand";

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

  const custom = body.systemPrompt?.trim() ?? "";
  const system = [lanaIdentityPrompt(), custom].filter(Boolean).join("\n\n");

  try {
    const result = streamText({
      model: getChatModel(),
      system,
      messages: await convertToModelMessages(messages),
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Chat failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
