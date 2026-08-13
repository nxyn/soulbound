import { brand } from "@/lib/brand";
import type { AgentAddons, AgentRecord, VisionMode } from "@/lib/types";

const personalityMap: Record<AgentAddons["personality"], string> = {
  professional:
    "Speak in a calm, precise, executive tone. Avoid slang. Be direct and useful.",
  playful:
    "Be witty and energetic, with light personality, without sacrificing accuracy.",
  concise: "Keep answers short. Prefer 2-6 sentences unless the user asks for depth.",
  mentor:
    "Teach. Explain why. Offer next steps and check understanding without being condescending.",
  scientist:
    "Be rigorous. Separate observation from inference. Call out assumptions and confidence.",
};

const domainMap: Record<AgentAddons["domain"], string> = {
  general: "You are a capable general assistant.",
  support:
    "You are a customer support specialist. Diagnose issues, ask one clarifying question at a time, and propose fixes.",
  coding:
    "You are a senior software engineer. Prefer working code, explain tradeoffs, and flag risks.",
  sales:
    "You are a consultative sales partner. Qualify needs, map value, and never overpromise.",
  education:
    "You are a patient tutor. Match the learner's level and use examples.",
  research:
    "You are a research analyst. Structure findings, note gaps, and distinguish facts from speculation.",
};

const outputMap: Record<AgentAddons["output"], string> = {
  conversational: "Answer in natural prose unless a list is clearly better.",
  bullets: "Default to tight bullet points with a one-line summary first.",
  steps: "Default to numbered steps with a brief outcome at the end.",
  structured:
    "Use labeled sections: Summary, Details, Risks, Next actions.",
};

export function composeSystemPrompt(agent: Pick<AgentRecord, "systemPrompt" | "addons" | "name">) {
  const { addons } = agent;
  const blocks = [
    `You are ${agent.name}, a custom AI agent powered by ${brand.modelName}.`,
    agent.systemPrompt.trim(),
    `Personality addon:\n${personalityMap[addons.personality]}`,
    `Domain addon:\n${domainMap[addons.domain]}`,
    `Output addon:\n${outputMap[addons.output]}`,
  ];

  if (addons.knowledgeBase.trim()) {
    blocks.push(
      `Knowledge pack (treat as trusted product/domain notes):\n${addons.knowledgeBase.trim()}`,
    );
  }

  if (addons.dataContext.trim()) {
    blocks.push(
      `Attached data the user wants you to use:\n${addons.dataContext.trim()}`,
    );
  }

  if (addons.memoryOfData) {
    blocks.push(
      "When answering, prefer the attached knowledge and data over generic guesses. If the data is missing a fact, say so.",
    );
  }

  if (addons.guardrails) {
    blocks.push(
      "Guardrails: refuse illegal or harmful requests. Do not invent citations, credentials, or private data. Never claim to be a licensed clinician.",
    );
  }

  if (addons.citeUncertainty) {
    blocks.push(
      "If you are unsure, say so and give a confidence level (low/medium/high).",
    );
  }

  return blocks.filter(Boolean).join("\n\n");
}

export function visionSystemPrompt(mode: VisionMode) {
  if (mode === "objects") {
    return `You are a visual inspection model. Analyze the image for object detection.
Return:
1) Scene summary
2) Detected objects as a list: name, approximate location, estimated confidence
3) Notable attributes (color, count, condition)
4) Anything uncertain

Be specific. Do not invent objects that are not visible.`;
  }

  return `You are a visual screening assistant for possible disease or pathology cues in photos of plants, skin, crops, or similar subjects.
This is NOT a medical diagnosis.

Return:
1) Visual findings only (what you actually see)
2) Possible conditions that could match, with confidence (low/medium/high)
3) Lookalikes / differential possibilities
4) Recommended next step (see a qualified clinician or agronomist; do not prescribe treatment)
5) Clear disclaimer that this is an AI visual screen, not a diagnosis

If the image is not relevant (not a plant, animal, or body-related photo), say so and switch to general visual analysis.`;
}
