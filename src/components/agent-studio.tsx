"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Trash2, MessageSquare, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createAgent, db, deleteAgent, saveAgent, seedIfEmpty } from "@/lib/db";
import { defaultAddons, type AgentAddons, type AgentRecord } from "@/lib/types";
import { cn } from "@/lib/utils";

const emptyDraft = (): Omit<AgentRecord, "id" | "createdAt" | "updatedAt"> => ({
  name: "",
  description: "",
  accent: "cyan",
  systemPrompt: "",
  addons: { ...defaultAddons },
});

export function AgentStudio() {
  const router = useRouter();
  const [agents, setAgents] = useState<AgentRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string | "new">("new");
  const [draft, setDraft] = useState(emptyDraft());
  const [status, setStatus] = useState("");

  async function reload() {
    await seedIfEmpty();
    const rows = await db.agents.orderBy("updatedAt").reverse().toArray();
    setAgents(rows);
  }

  useEffect(() => {
    void reload();
  }, []);

  function load(agent: AgentRecord | "new") {
    if (agent === "new") {
      setSelectedId("new");
      setDraft(emptyDraft());
      return;
    }
    setSelectedId(agent.id);
    setDraft({
      name: agent.name,
      description: agent.description,
      accent: agent.accent,
      systemPrompt: agent.systemPrompt,
      addons: { ...agent.addons },
    });
  }

  function patchAddons(patch: Partial<AgentAddons>) {
    setDraft((current) => ({ ...current, addons: { ...current.addons, ...patch } }));
  }

  async function onSave() {
    if (!draft.name.trim() || !draft.systemPrompt.trim()) {
      setStatus("Name and system prompt are required.");
      return;
    }

    if (selectedId === "new") {
      const created = await createAgent(draft);
      setStatus("Agent created.");
      await reload();
      setSelectedId(created.id);
    } else {
      const existing = agents.find((agent) => agent.id === selectedId);
      if (!existing) return;
      await saveAgent({ ...existing, ...draft });
      setStatus("Saved to browser DB.");
      await reload();
    }
  }

  async function onDelete() {
    if (selectedId === "new") return;
    await deleteAgent(selectedId);
    load("new");
    await reload();
    setStatus("Deleted.");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <aside className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-zinc-300">Your agents</h2>
          <Button size="sm" variant="ghost" onClick={() => load("new")}>
            <Plus className="size-4" />
            New
          </Button>
        </div>
        <div className="space-y-2">
          {agents.map((agent) => (
            <button
              key={agent.id}
              type="button"
              onClick={() => load(agent)}
              className={cn(
                "w-full rounded-xl border px-3 py-3 text-left transition-colors",
                selectedId === agent.id
                  ? "border-cyan-300/40 bg-cyan-300/10"
                  : "border-white/10 bg-white/4 hover:bg-white/8",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-zinc-100">{agent.name}</span>
                <Sparkles className="size-3.5 text-cyan-300" />
              </div>
              <p className="mt-1 line-clamp-2 text-xs text-zinc-500">
                {agent.description}
              </p>
            </button>
          ))}
        </div>
      </aside>

      <section className="rounded-2xl border border-white/10 bg-black/30 p-5 sm:p-7">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-white">Agent builder</h1>
            <p className="mt-1 text-sm text-zinc-400">
              System prompt plus stacked addons. Saved locally in IndexedDB.
            </p>
          </div>
          {selectedId !== "new" && (
            <Button asChild>
              <Link href={`/agents/${selectedId}`}>
                <MessageSquare className="size-4" />
                Chat
              </Link>
            </Button>
          )}
        </div>

        <div className="grid gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name">
              <Input
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                placeholder="Nightshift triage"
              />
            </Field>
            <Field label="Accent">
              <Select
                value={draft.accent}
                onValueChange={(value) => setDraft({ ...draft, accent: value })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cyan">Cyan</SelectItem>
                  <SelectItem value="violet">Violet</SelectItem>
                  <SelectItem value="amber">Amber</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>

          <Field label="Short description">
            <Input
              value={draft.description}
              onChange={(event) =>
                setDraft({ ...draft, description: event.target.value })
              }
              placeholder="What this agent is for"
            />
          </Field>

          <Field label="Core system prompt">
            <Textarea
              value={draft.systemPrompt}
              onChange={(event) =>
                setDraft({ ...draft, systemPrompt: event.target.value })
              }
              placeholder="Who the agent is, how it should behave, what it must never do..."
              className="min-h-36"
            />
          </Field>

          <div>
            <div className="mb-3 flex items-center gap-2">
              <h3 className="text-sm font-medium text-zinc-200">Prompt addons</h3>
              <Badge variant="secondary">stacked into the system prompt</Badge>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Personality">
                <Select
                  value={draft.addons.personality}
                  onValueChange={(value) =>
                    patchAddons({ personality: value as AgentAddons["personality"] })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="playful">Playful</SelectItem>
                    <SelectItem value="concise">Concise</SelectItem>
                    <SelectItem value="mentor">Mentor</SelectItem>
                    <SelectItem value="scientist">Scientist</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Domain">
                <Select
                  value={draft.addons.domain}
                  onValueChange={(value) =>
                    patchAddons({ domain: value as AgentAddons["domain"] })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="support">Support</SelectItem>
                    <SelectItem value="coding">Coding</SelectItem>
                    <SelectItem value="sales">Sales</SelectItem>
                    <SelectItem value="education">Education</SelectItem>
                    <SelectItem value="research">Research</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Output">
                <Select
                  value={draft.addons.output}
                  onValueChange={(value) =>
                    patchAddons({ output: value as AgentAddons["output"] })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="conversational">Conversational</SelectItem>
                    <SelectItem value="bullets">Bullets</SelectItem>
                    <SelectItem value="steps">Step by step</SelectItem>
                    <SelectItem value="structured">Structured sections</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>
          </div>

          <Field label="Knowledge pack">
            <Textarea
              value={draft.addons.knowledgeBase}
              onChange={(event) =>
                patchAddons({ knowledgeBase: event.target.value })
              }
              placeholder="FAQs, product rules, policies, brand voice..."
              className="min-h-28"
            />
          </Field>

          <Field label="Attached data">
            <Textarea
              value={draft.addons.dataContext}
              onChange={(event) => patchAddons({ dataContext: event.target.value })}
              placeholder="CSV snippets, notes, inventory, user profiles the agent should use..."
              className="min-h-28"
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Toggle
              label="Safety guardrails"
              checked={draft.addons.guardrails}
              onChange={(checked) => patchAddons({ guardrails: checked })}
            />
            <Toggle
              label="Cite uncertainty"
              checked={draft.addons.citeUncertainty}
              onChange={(checked) => patchAddons({ citeUncertainty: checked })}
            />
            <Toggle
              label="Prefer attached data"
              checked={draft.addons.memoryOfData}
              onChange={(checked) => patchAddons({ memoryOfData: checked })}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => void onSave()} className="bg-cyan-300 text-zinc-950 hover:bg-cyan-200">
              Save agent
            </Button>
            {selectedId !== "new" && (
              <>
                <Button
                  variant="outline"
                  onClick={() => router.push(`/agents/${selectedId}`)}
                >
                  Open chat
                </Button>
                <Button variant="destructive" onClick={() => void onDelete()}>
                  <Trash2 className="size-4" />
                  Delete
                </Button>
              </>
            )}
            {status ? <span className="text-sm text-zinc-400">{status}</span> : null}
          </div>
        </div>
      </section>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/4 px-3 py-3">
      <span className="text-sm text-zinc-200">{label}</span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  );
}
