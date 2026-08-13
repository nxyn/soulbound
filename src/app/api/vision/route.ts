import { generateText } from "ai";
import { getChatModel } from "@/lib/ai";
import { visionSystemPrompt } from "@/lib/prompts";
import type { VisionMode } from "@/lib/types";

export const maxDuration = 60;

function parseImagePayload(dataUrl: string) {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl);
  if (!match?.[1] || !match[2]) {
    return { mediaType: "image/jpeg", image: dataUrl };
  }
  return { mediaType: match[1], image: match[2] };
}

export async function POST(req: Request) {
  const body = (await req.json()) as {
    mode?: VisionMode;
    image?: string;
    note?: string;
  };

  if (!body.image || typeof body.image !== "string") {
    return Response.json({ error: "image is required" }, { status: 400 });
  }

  if (body.image.length > 6_000_000) {
    return Response.json({ error: "image is too large" }, { status: 413 });
  }

  const mode: VisionMode = body.mode === "disease" ? "disease" : "objects";
  const userNote = body.note?.trim();
  const parsed = parseImagePayload(body.image);

  try {
    const result = await generateText({
      model: getChatModel(),
      system: visionSystemPrompt(mode),
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: userNote
                ? `Analyze this image. Extra context from the user: ${userNote}`
                : "Analyze this image thoroughly.",
            },
            {
              type: "image",
              image: parsed.image,
              mediaType: parsed.mediaType,
            },
          ],
        },
      ],
    });

    return Response.json({ text: result.text, mode });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Vision failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
