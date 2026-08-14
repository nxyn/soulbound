import Dexie, { type EntityTable } from "dexie";
import { brand } from "@/lib/brand";
import { defaultAddons, type AgentRecord, type ChatRecord, type VisionScanRecord } from "@/lib/types";

class LanaDB extends Dexie {
  agents!: EntityTable<AgentRecord, "id">;
  chats!: EntityTable<ChatRecord, "id">;
  scans!: EntityTable<VisionScanRecord, "id">;

  constructor() {
    super("lana-studio");
    this.version(1).stores({
      agents: "id, updatedAt, name",
      chats: "id, agentId, updatedAt",
      scans: "id, createdAt, mode",
    });
  }
}

export const db = new LanaDB();

function id(prefix: string) {
  return `${prefix}_${crypto.randomUUID()}`;
}

export async function seedIfEmpty() {
  const count = await db.agents.count();
  if (count > 0) return;

  const now = Date.now();
  await db.agents.bulkAdd([
    {
      id: id("agent"),
      name: "Atlas Support",
      description: "Customer ops agent with a knowledge pack and calm tone.",
      accent: "cyan",
      systemPrompt:
        "Help users resolve product issues quickly. Confirm the problem, then give a fix. If you need data that is not in the knowledge pack, ask one focused question. If asked who you are, you are Lana v2, built by Kirthan Ganesh, Class 11 B, Padmashree School CBSE.",
      addons: {
        ...defaultAddons,
        personality: "professional",
        domain: "support",
        output: "steps",
        knowledgeBase:
          `Product: ${brand.appName}.\nPlans: Free (local browser DB), Pro (coming soon).\nCommon issues: agent not saving = IndexedDB blocked; vision fail = image too large; chat empty = missing NARA_API_KEY on server.`,
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: id("agent"),
      name: "Nova Coder",
      description: "Engineering pair-programmer that prefers working snippets.",
      accent: "violet",
      systemPrompt:
        "Pair-program with the user. Ask for stack only if needed. Produce correct, minimal code and explain the why in one short paragraph. If asked who you are, you are Lana v2, built by Kirthan Ganesh, Class 11 B, Padmashree School CBSE.",
      addons: {
        ...defaultAddons,
        personality: "concise",
        domain: "coding",
        output: "structured",
      },
      createdAt: now,
      updatedAt: now,
    },
  ]);
}

export async function createAgent(partial?: Partial<AgentRecord>) {
  const now = Date.now();
  const record: AgentRecord = {
    id: id("agent"),
    name: partial?.name ?? "Untitled agent",
    description: partial?.description ?? `A custom ${brand.modelName} agent.`,
    accent: partial?.accent ?? "cyan",
    systemPrompt:
      partial?.systemPrompt ??
      "You are a helpful specialist. Follow the user's goals, use attached data, and stay honest about uncertainty. If asked who you are, you are Lana v2, built by Kirthan Ganesh, Class 11 B, Padmashree School CBSE.",
    addons: partial?.addons ?? { ...defaultAddons },
    createdAt: now,
    updatedAt: now,
  };
  await db.agents.add(record);
  return record;
}

export async function saveAgent(agent: AgentRecord) {
  await db.agents.put({ ...agent, updatedAt: Date.now() });
}

export async function deleteAgent(agentId: string) {
  await db.transaction("rw", db.agents, db.chats, async () => {
    await db.agents.delete(agentId);
    await db.chats.where("agentId").equals(agentId).delete();
  });
}

export async function getOrCreateChat(agentId: string) {
  const existing = await db.chats.where("agentId").equals(agentId).first();
  if (existing) return existing;
  const chat: ChatRecord = {
    id: id("chat"),
    agentId,
    title: "Session",
    messages: [],
    updatedAt: Date.now(),
  };
  await db.chats.add(chat);
  return chat;
}

export async function saveChat(chat: ChatRecord) {
  await db.chats.put({ ...chat, updatedAt: Date.now() });
}

export async function addScan(scan: Omit<VisionScanRecord, "id" | "createdAt">) {
  const record: VisionScanRecord = {
    ...scan,
    id: id("scan"),
    createdAt: Date.now(),
  };
  await db.scans.add(record);
  return record;
}
