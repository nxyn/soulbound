import { createOpenAI } from "@ai-sdk/openai";

export function getNaraProvider() {
  const apiKey = process.env.NARA_API_KEY;
  if (!apiKey) {
    throw new Error("NARA_API_KEY is not configured");
  }

  return createOpenAI({
    apiKey,
    baseURL: process.env.NARA_BASE_URL ?? "https://router.bynara.id/v1",
    name: "nara",
  });
}

export function getChatModel() {
  const provider = getNaraProvider();
  const modelId = process.env.NARA_MODEL ?? "agnes-2.5-flash";
  return provider.chat(modelId);
}
