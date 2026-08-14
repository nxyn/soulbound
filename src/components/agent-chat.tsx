"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { DefaultChatTransport } from "ai";
import { useChat } from "@ai-sdk/react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { db, getOrCreateChat, saveChat, seedIfEmpty } from "@/lib/db";
import { brand } from "@/lib/brand";
import { composeSystemPrompt } from "@/lib/prompts";
import { cn } from "@/lib/utils";
import type { AgentRecord, ChatMessageRecord } from "@/lib/types";

function textFromParts(parts: Array<{ type: string; text?: string }>) {
  return parts
    .filter((part) => part.type === "text" && part.text)
    .map((part) => part.text ?? "")
    .join("");
}

export function AgentChat({
  agentId,
  compact = false,
}: {
  agentId: string;
  compact?: boolean;
}) {
  const [agent, setAgent] = useState<AgentRecord | null>(null);
  const [chatId, setChatId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, status]);

  function send() {
    const text = input.trim();
    if (!text || busy) return;
    void sendMessage({ text });
    setInput("");
  }

  if (agent === null && hydrated) {
    return (
      <div className="rounded-2xl border border-white/10 p-8 text-zinc-400">
        This chatbot is not on this device.{" "}
        <Link className="text-cyan-300" href="/agents">
          Make one
        </Link>
      </div>
    );
  }

  if (!agent) {
    return <div className="p-6 text-zinc-500">Opening chat...</div>;
  }

  const busy = status === "submitted" || status === "streaming";
  const initial = agent.name.trim().charAt(0).toUpperCase() || "L";

  return (
    <div className="flex h-[min(78vh,720px)] flex-col overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/80">
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
        {!compact ? (
          <Link
            href="/chat"
            className="rounded-full p-2 text-zinc-400 hover:bg-white/8 hover:text-white"
            aria-label="Back to chats"
          >
            <ArrowLeft className="size-4" />
          </Link>
        ) : null}
        <div className="flex size-10 items-center justify-center rounded-full bg-cyan-300 text-sm font-bold text-zinc-950">
          {initial}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate font-medium text-white">{agent.name}</div>
          <div className="truncate text-xs text-zinc-500">
            {busy ? "Typing..." : agent.description || `Online · ${brand.modelName}`}
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.length === 0 ? (
          <div className="mx-auto mt-10 max-w-xs text-center text-sm text-zinc-500">
            Say hi to {agent.name}. Messages stay on this device.
          </div>
        ) : (
          messages.map((message) => {
            const mine = message.role === "user";
            const text = textFromParts(message.parts);
            return (
              <div
                key={message.id}
                className={cn("flex", mine ? "justify-end" : "justify-start")}
              >
                {!mine ? (
                  <div className="mr-2 mt-1 flex size-7 shrink-0 items-center justify-center rounded-full bg-cyan-300/20 text-[11px] font-bold text-cyan-200">
                    {initial}
                  </div>
                ) : null}
                <div
                  className={cn(
                    "max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm leading-6",
                    mine
                      ? "rounded-br-md bg-cyan-300 text-zinc-950"
                      : "rounded-bl-md bg-white/10 text-zinc-100",
                  )}
                >
                  {text || (busy && !mine ? "..." : "")}
                </div>
              </div>
            );
          })
        )}
        {busy && messages.at(-1)?.role === "user" ? (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-md bg-white/10 px-4 py-3 text-cyan-200">
              • • •
            </div>
          </div>
        ) : null}
        {error ? (
          <div className="rounded-xl bg-red-500/15 px-3 py-2 text-sm text-red-200">
            {error.message}
          </div>
        ) : null}
        <div ref={bottomRef} />
      </div>

      <form
        className="border-t border-white/10 p-3"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-2 py-1.5">
          <Input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Message..."
            className="h-10 border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent"
            autoComplete="off"
          />
          <Button
            type="submit"
            disabled={busy || !input.trim()}
            className="rounded-full bg-cyan-300 px-4 text-zinc-950 hover:bg-cyan-200"
          >
            Send
          </Button>
        </div>
      </form>
    </div>
  );
}
