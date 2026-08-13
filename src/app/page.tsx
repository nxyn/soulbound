import Link from "next/link";
import { ArrowRight, Bot, Eye, Database, Cpu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { brand, creditLine } from "@/lib/brand";

export default function Home() {
  return (
    <div className="space-y-14">
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/60 p-8 sm:p-14">
        <div className="absolute -right-16 -top-16 size-72 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="absolute -bottom-20 left-20 size-72 rounded-full bg-violet-500/10 blur-3xl" />
        <Badge className="mb-6 border-cyan-300/30 bg-cyan-400/10 text-cyan-200">
          {brand.modelName} · school project
        </Badge>
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-6xl">
          Design agents.
          <span className="block bg-gradient-to-r from-cyan-300 via-sky-200 to-violet-300 bg-clip-text text-transparent">
            See through images.
          </span>
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-zinc-400">
          {brand.appName} is a private studio for custom chat agents and visual
          inspection. System prompts, knowledge packs, and conversations live in
          your browser. Every agent is powered by {brand.modelName}.
        </p>
        <p className="mt-3 text-sm text-zinc-500">{creditLine}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg" className="bg-cyan-300 text-zinc-950 hover:bg-cyan-200">
            <Link href="/agents">
              Build an agent <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="border-white/15">
            <Link href="/vision">Open vision lab</Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            icon: Bot,
            title: "Custom agents",
            body: "Write a system prompt, then stack personality, domain, data, and output addons.",
          },
          {
            icon: Eye,
            title: "Vision scans",
            body: "Drop an image for object detection or a visual disease screen with confidence notes.",
          },
          {
            icon: Database,
            title: "Browser database",
            body: "Agents, chats, and scans persist in IndexedDB. Nothing is stored on a remote app DB.",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-white/10 bg-white/4 p-6"
          >
            <item.icon className="mb-4 size-5 text-cyan-300" />
            <h2 className="text-lg font-medium text-white">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-400">{item.body}</p>
          </div>
        ))}
      </section>

      <section className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/30 px-5 py-4 text-sm text-zinc-400">
        <Cpu className="size-4 text-violet-300" />
        Powered by {brand.modelName} · made by {brand.author}, Class {brand.className},{" "}
        {brand.school}
      </section>
    </div>
  );
}
