"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AgentChat } from "@/components/agent-chat";
import { db, seedIfEmpty } from "@/lib/db";
import { cn } from "@/lib/utils";
import type { AgentRecord } from "@/lib/types";

export function ChatHub() {
  const [agents, setAgents] = useState<AgentRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      await seedIfEmpty();
      const rows = await db.agents.orderBy("updatedAt").reverse().toArray();
      setAgents(rows);
      setSelectedId((current) => current ?? rows[0]?.id ?? null);
    })();
  }, []);

  const selected = agents.find((agent) => agent.id === selectedId) ?? null;

  if (agents.length === 0) {
    return (
      <div className="rounded-3xl border border-white/10 bg-black/35 p-8 text-center">
        <h1 className="text-2xl font-semibold text-white">Chat</h1>
        <p className="mt-2 text-sm text-zinc-400">Make a chatbot first, then talk to it here.</p>
        <Link
          href="/agents"
          className="mt-5 inline-flex rounded-full bg-cyan-300 px-5 py-2.5 text-sm font-medium text-zinc-950"
        >
          Make a chatbot
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
      <aside className="space-y-2">
        <h1 className="px-1 text-lg font-semibold text-white">Chats</h1>
        {agents.map((agent) => (
          <button
            key={agent.id}
            type="button"
            onClick={() => setSelectedId(agent.id)}
            className={cn(
              "flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left",
              selectedId === agent.id
                ? "border-cyan-300/40 bg-cyan-300/10"
                : "border-white/10 bg-white/4 hover:bg-white/8",
            )}
          >
            <span className="flex size-9 items-center justify-center rounded-full bg-cyan-300 text-sm font-bold text-zinc-950">
              {agent.name.trim().charAt(0).toUpperCase() || "L"}
            </span>
            <span className="min-w-0">
              <span className="block truncate font-medium text-white">{agent.name}</span>
              <span className="block truncate text-xs text-zinc-500">
                {agent.description || "Tap to chat"}
              </span>
            </span>
          </button>
        ))}
        <Link href="/agents" className="block px-1 pt-2 text-sm text-cyan-300">
          Edit chatbots
        </Link>
      </aside>

      {selected ? <AgentChat key={selected.id} agentId={selected.id} compact /> : null}
    </div>
  );
}
