"use client";

import { useEffect, useState } from "react";
import { ScanSearch, Stethoscope, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { addScan, db, seedIfEmpty } from "@/lib/db";
import { brand } from "@/lib/brand";
import type { VisionMode, VisionScanRecord } from "@/lib/types";
import { cn } from "@/lib/utils";

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.readAsDataURL(file);
  });
}

export function VisionLab() {
  const [mode, setMode] = useState<VisionMode>("objects");
  const [note, setNote] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<VisionScanRecord[]>([]);

  async function reloadHistory() {
    await seedIfEmpty();
    const rows = await db.scans.orderBy("createdAt").reverse().limit(8).toArray();
    setHistory(rows);
  }

  useEffect(() => {
    void reloadHistory();
  }, []);

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    if (file.size > 4_000_000) {
      setError("Keep images under 4MB.");
      return;
    }
    setError("");
    setFileName(file.name);
    setPreview(await fileToDataUrl(file));
    setResult("");
  }

  async function analyze() {
    if (!preview) {
      setError("Upload an image first.");
      return;
    }
    setBusy(true);
    setError("");
    setResult("");
    try {
      const response = await fetch("/api/vision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, image: preview, note }),
      });
      const data = (await response.json()) as { text?: string; error?: string };
      if (!response.ok) {
        throw new Error(data.error ?? "Vision request failed");
      }
      const text = data.text ?? "";
      setResult(text);
      await addScan({
        mode,
        imageName: fileName || "scan",
        imageDataUrl: preview,
        result: text,
      });
      await reloadHistory();
    } catch (scanError) {
      setError(scanError instanceof Error ? scanError.message : "Scan failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-white">Vision lab</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-400">
          Run {brand.modelName} on an image. Object detection maps what is in the frame.
          Disease screen is a visual finding report only — not a diagnosis.
        </p>
      </div>

      <div className="flex gap-2">
        <ModeChip
          active={mode === "objects"}
          onClick={() => setMode("objects")}
          icon={ScanSearch}
          label="Object detection"
        />
        <ModeChip
          active={mode === "disease"}
          onClick={() => setMode("disease")}
          icon={Stethoscope}
          label="Disease screen"
        />
      </div>

      {mode === "disease" ? (
        <div className="rounded-xl border border-amber-300/20 bg-amber-400/8 px-4 py-3 text-sm text-amber-100">
          Visual screening only. Do not treat this as medical or veterinary advice.
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="space-y-4 rounded-2xl border border-white/10 bg-black/35 p-5">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/3 px-6 py-10 text-center">
            <Upload className="mb-3 size-6 text-cyan-300" />
            <div className="text-sm text-zinc-200">Drop or click to upload</div>
            <div className="mt-1 text-xs text-zinc-500">PNG, JPG · under 4MB</div>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => void onFile(event.target.files?.[0])}
            />
          </label>
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt="Selected for analysis"
              className="max-h-80 w-full rounded-xl object-contain bg-black/40"
            />
          ) : null}
          <Textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Optional context: plant type, symptoms, what to look for..."
          />
          <Button
            onClick={() => void analyze()}
            disabled={busy}
            className="bg-cyan-300 text-zinc-950 hover:bg-cyan-200"
          >
            {busy ? "Scanning..." : "Run vision model"}
          </Button>
          {error ? <p className="text-sm text-red-300">{error}</p> : null}
        </section>

        <section className="rounded-2xl border border-white/10 bg-black/35 p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-medium text-white">Model output</h2>
            <Badge variant="secondary">{mode}</Badge>
          </div>
          <pre className="min-h-64 whitespace-pre-wrap font-sans text-sm leading-6 text-zinc-300">
            {result || "Results appear here after a scan."}
          </pre>
        </section>
      </div>

      {history.length > 0 ? (
        <section>
          <h2 className="mb-3 text-sm font-medium text-zinc-300">
            Recent scans in this browser
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {history.map((scan) => (
              <button
                key={scan.id}
                type="button"
                className="overflow-hidden rounded-xl border border-white/10 bg-white/4 text-left"
                onClick={() => {
                  setMode(scan.mode);
                  setPreview(scan.imageDataUrl);
                  setFileName(scan.imageName);
                  setResult(scan.result);
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={scan.imageDataUrl}
                  alt={scan.imageName}
                  className="h-28 w-full object-cover"
                />
                <div className="px-3 py-2">
                  <div className="text-xs uppercase tracking-wide text-cyan-300">
                    {scan.mode}
                  </div>
                  <div className="truncate text-sm text-zinc-200">
                    {scan.imageName}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function ModeChip({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof ScanSearch;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm",
        active
          ? "border-cyan-300/40 bg-cyan-300/15 text-white"
          : "border-white/10 text-zinc-400 hover:text-white",
      )}
    >
      <Icon className="size-4" />
      {label}
    </button>
  );
}
