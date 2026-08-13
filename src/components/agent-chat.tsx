"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { DefaultChatTransport } from "ai";
import { useChat } from "@ai-sdk/react";
import { ArrowLeft, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { db, getOrCreateChat, saveChat, seedIfEmpty } from "@/lib/db";
import { brand } from "@/lib/brand";
import { composeSystemPrompt } from "@/lib/prompts";
import type { AgentRecord, ChatMessageRecord } from "@/lib/types";

function textFromParts(parts: Array<{ type: string; text?: string }>) {
  return parts
    .filter((part) => part.type === "text" && part.text)
    .map((part) => part.text ?? "")
    .join("");
}

export function AgentChat({ agentId }: { agentId: string }) {
  const [agent, setAgent] = useState<AgentRecord | null>(null);
  const [chatId, setChatId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [hydrated, setHydrated] = useState(false);

  const systemPrompt = useMemo(
    () => (agent ? composeSystemPrompt(agent) : ""),
    [agent],
  );
  const promptRef = useRef("");

  useEffect(() => {
    promptRef.current = systemPrompt;
  }, [systemPrompt]);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        body: () => ({ systemPrompt: promptRef.current }),
      }),
    [],
  );

  const { messages, sendMessage, status, setMessages, error } = useChat({
    transport,
  });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      await seedIfEmpty();
      const found = await db.agents.get(agentId);
      if (!found || cancelled) {
        if (!cancelled) setAgent(null);
        return;
      }
      setAgent(found);
      const chat = await getOrCreateChat(agentId);
      if (cancelled) return;
      setChatId(chat.id);
      setMessages(
        chat.messages.map((message) => ({
          id: message.id,
          role: message.role,
          parts: [{ type: "text" as const, text: message.text }],
        })),
      );
      setHydrated(true);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [agentId, setMessages]);

  useEffect(() => {
    if (!chatId || !hydrated) return;
    const records: ChatMessageRecord[] = messages.map((message) => ({
      id: message.id,
      role: message.role === "assistant" ? "assistant" : "user",
      text: textFromParts(message.parts),
      createdAt: Date.now(),
    }));
    void saveChat({
      id: chatId,
      agentId,
      title: "Session",
      messages: records,
      updatedAt: Date.now(),
    });
  }, [messages, chatId, agentId, hydrated]);

  if (agent === null && hydrated) {
    return (
      <div className="rounded-2xl border border-white/10 p-8 text-zinc-400">
        Agent not found in this browser.{" "}
        <Link className="text-cyan-300" href="/agents">
          Create one
        </Link>
      </div>
    );
  }

  if (!agent) {
    return <div className="text-zinc-500">Loading local agent...</div>;
  }

  const busy = status === "submitted" || status === "streaming";

  return (
    <div className="flex min-h-[70vh] flex-col rounded-2xl border border-white/10 bg-black/35">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div>
          <Link
            href="/agents"
            className="mb-1 inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-200"
          >
            <ArrowLeft className="size-3" /> Agents
          </Link>
          <h1 className="text-xl font-semibold text-white">{agent.name}</h1>
          <p className="text-sm text-zinc-500">{agent.description}</p>
        </div>
        <div className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 font-mono text-[11px] tracking-wider text-cyan-200">
          {brand.modelName}
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-6">
        {messages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/12 p-6 text-sm text-zinc-500">
            Start a conversation. This agent will use your system prompt, knowledge
            pack, and attached data.
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={
                message.role === "user"
                  ? "ml-auto max-w-[80%] rounded-2xl bg-cyan-300/15 px-4 py-3 text-sm text-cyan-50"
                  : "max-w-[85%] rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm leading-6 text-zinc-200"
              }
            >
              {textFromParts(message.parts) || (busy ? "Thinking..." : "")}
            </div>
          ))
        )}
        {error ? (
          <div className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error.message}
          </div>
        ) : null}
      </div>

      <form
        className="border-t border-white/10 p-4"
        onSubmit={(event) => {
          event.preventDefault();
          const text = input.trim();
          if (!text || busy) return;
          void sendMessage({ text });
          setInput("");
        }}
      >
        <div className="flex gap-3">
          <Textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={`Message ${agent.name}...`}
            className="min-h-16"
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                const text = input.trim();
                if (!text || busy) return;
                void sendMessage({ text });
                setInput("");
              }
            }}
          />
          <Button
            type="submit"
            disabled={busy}
            className="self-end bg-cyan-300 text-zinc-950 hover:bg-cyan-200"
          >
            <Send className="size-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
