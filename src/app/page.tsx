import Link from "next/link";
import { Bot, Eye, MessageCircle } from "lucide-react";
import { brand, creditLine } from "@/lib/brand";

export default function Home() {
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <section className="rounded-3xl border border-white/10 bg-black/35 p-8 text-center sm:p-12">
        <p className="text-sm text-cyan-300">{brand.modelName}</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          Make a chatbot.
          <span className="mt-2 block text-cyan-300">Then talk to it.</span>
        </h1>
        <p className="mt-4 text-sm text-zinc-400">{creditLine}</p>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/agents"
          className="rounded-3xl border border-white/10 bg-white/5 p-7 transition-colors hover:border-cyan-300/40 hover:bg-cyan-300/10"
        >
          <Bot className="size-8 text-cyan-300" />
          <h2 className="mt-4 text-xl font-semibold text-white">Make</h2>
          <p className="mt-2 text-sm text-zinc-400">Create your custom chatbot.</p>
        </Link>
        <Link
          href="/chat"
          className="rounded-3xl border border-white/10 bg-white/5 p-7 transition-colors hover:border-cyan-300/40 hover:bg-cyan-300/10"
        >
          <MessageCircle className="size-8 text-cyan-300" />
          <h2 className="mt-4 text-xl font-semibold text-white">Chat</h2>
          <p className="mt-2 text-sm text-zinc-400">Open a chatbot and send messages.</p>
        </Link>
        <Link
          href="/vision"
          className="rounded-3xl border border-white/10 bg-white/5 p-7 transition-colors hover:border-cyan-300/40 hover:bg-cyan-300/10"
        >
          <Eye className="size-8 text-cyan-300" />
          <h2 className="mt-4 text-xl font-semibold text-white">Scan</h2>
          <p className="mt-2 text-sm text-zinc-400">Pick a photo. Get one word.</p>
        </Link>
      </section>
    </div>
  );
}
