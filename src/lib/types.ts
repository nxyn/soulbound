export type PersonalityAddon =
  | "professional"
  | "playful"
  | "concise"
  | "mentor"
  | "scientist";

export type DomainAddon =
  | "general"
  | "support"
  | "coding"
  | "sales"
  | "education"
  | "research";

export type OutputAddon =
  | "conversational"
  | "bullets"
  | "steps"
  | "structured";

export type AgentAddons = {
  personality: PersonalityAddon;
  domain: DomainAddon;
  output: OutputAddon;
  knowledgeBase: string;
  dataContext: string;
  guardrails: boolean;
  citeUncertainty: boolean;
  memoryOfData: boolean;
};

export type AgentRecord = {
  id: string;
  name: string;
  description: string;
  accent: string;
  systemPrompt: string;
  addons: AgentAddons;
  createdAt: number;
  updatedAt: number;
};

export type ChatMessageRecord = {
  id: string;
  role: "user" | "assistant" | "system";
  text: string;
  createdAt: number;
};

export type ChatRecord = {
  id: string;
  agentId: string;
  title: string;
  messages: ChatMessageRecord[];
  updatedAt: number;
};

export type VisionMode = "objects" | "disease";

export type VisionScanRecord = {
  id: string;
  mode: VisionMode;
  imageName: string;
  imageDataUrl: string;
  result: string;
  createdAt: number;
};

export const defaultAddons: AgentAddons = {
  personality: "professional",
  domain: "general",
  output: "conversational",
  knowledgeBase: "",
  dataContext: "",
  guardrails: true,
  citeUncertainty: true,
  memoryOfData: true,
};
