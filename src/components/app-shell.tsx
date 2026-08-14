"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, Eye, Hexagon, MessageCircle, Sparkles } from "lucide-react";
import { brand, creditLine } from "@/lib/brand";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home", icon: Sparkles },
  { href: "/agents", label: "Chatbots", icon: Bot },
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/vision", label: "Scan", icon: Eye },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="relative min-h-full overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_8%,rgba(34,211,238,0.16),transparent_32%),radial-gradient(circle_at_88%_0%,rgba(167,139,250,0.18),transparent_28%),radial-gradient(circle_at_50%_100%,rgba(14,165,233,0.08),transparent_36%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.22] [background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:72px_72px]" />

      <header className="relative z-20 border-b border-white/8 bg-black/30 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-cyan-400/15 ring-1 ring-cyan-300/30">
              <Hexagon className="size-4 text-cyan-300" />
            </span>
            <div className="leading-tight">
              <div className="font-mono text-[11px] tracking-[0.28em] text-cyan-300/80">
                LANA
              </div>
              <div className="text-sm font-medium text-zinc-100">Studio</div>
            </div>
          </Link>

          <nav className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1">
            {links.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-2 rounded-full px-3 py-1.5 text-sm transition-colors",
                    active
                      ? "bg-white/12 text-white shadow-[0_0_24px_rgba(34,211,238,0.18)]"
                      : "text-zinc-400 hover:text-zinc-100",
                  )}
                >
                  <Icon className="size-3.5" />
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>

      <footer className="relative z-10 border-t border-white/8 bg-black/20">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>
            {brand.appName} · powered by {brand.modelName}
          </span>
          <span>{creditLine}</span>
        </div>
      </footer>
    </div>
  );
}
