"use client";

import { useEffect, useRef, useState } from "react";
import { ScanSearch, Stethoscope, Upload } from "lucide-react";
import { addScan, db, seedIfEmpty } from "@/lib/db";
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
  const inputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<VisionMode>("objects");
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<VisionScanRecord[]>([]);

  async function reloadHistory() {
    await seedIfEmpty();
    const rows = await db.scans.orderBy("createdAt").reverse().limit(6).toArray();
    setHistory(rows);
  }

  useEffect(() => {
    void reloadHistory();
  }, []);

  async function scanImage(dataUrl: string, name: string, scanMode: VisionMode) {
    setBusy(true);
    setError("");
    setResult("");
    try {
      const response = await fetch("/api/vision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: scanMode, image: dataUrl }),
      });
      const data = (await response.json()) as { text?: string; error?: string };
      if (!response.ok) {
        throw new Error(data.error ?? "Scan failed");
      }
      const word = (data.text ?? "UNKNOWN").split(/\s+/)[0]?.toUpperCase() ?? "UNKNOWN";
      setResult(word);
      await addScan({
        mode: scanMode,
        imageName: name || "photo",
        imageDataUrl: dataUrl,
        result: word,
      });
      await reloadHistory();
    } catch (scanError) {
      setError(scanError instanceof Error ? scanError.message : "Scan failed");
    } finally {
      setBusy(false);
    }
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please pick a photo.");
      return;
    }
    if (file.size > 4_000_000) {
      setError("Photo is too big. Try one under 4MB.");
      return;
    }
    const dataUrl = await fileToDataUrl(file);
    setPreview(dataUrl);
    await scanImage(dataUrl, file.name, mode);
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-white">Scan a photo</h1>
        <p className="mt-1 text-sm text-zinc-400">Tap a picture. Get one word.</p>
      </div>

      <div className="flex justify-center gap-2">
        <ModeChip
          active={mode === "objects"}
          onClick={() => setMode("objects")}
          icon={ScanSearch}
          label="What is it?"
        />
        <ModeChip
          active={mode === "disease"}
          onClick={() => setMode("disease")}
          icon={Stethoscope}
          label="Health check"
        />
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          void onFile(file);
        }}
      />

      {!preview ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex min-h-[22rem] w-full flex-col items-center justify-center rounded-3xl border border-dashed border-cyan-300/30 bg-black/40 text-center"
        >
          <span className="mb-4 flex size-16 items-center justify-center rounded-full bg-cyan-300/15 ring-1 ring-cyan-300/40">
            <Upload className="size-7 text-cyan-200" />
          </span>
          <span className="text-lg font-medium text-white">Add a photo</span>
          <span className="mt-1 text-sm text-zinc-500">Camera or gallery</span>
        </button>
      ) : (
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview}
            alt="Scan"
            className="max-h-[70vh] w-full object-contain"
          />
          {busy ? (
            <>
              <div className="absolute inset-0 bg-cyan-300/8" />
              <div className="lana-scan-line pointer-events-none absolute right-[6%] left-[6%] h-1 rounded-full bg-cyan-300 shadow-[0_0_28px_8px_rgba(34,211,238,0.85)]" />
              <div className="absolute inset-x-0 bottom-5 text-center text-sm tracking-[0.35em] text-cyan-200">
                SCANNING
              </div>
            </>
          ) : null}
          {!busy && result ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25">
              <span className="px-4 text-center text-6xl font-black tracking-[0.18em] text-cyan-300 drop-shadow-[0_0_28px_rgba(34,211,238,0.95)] sm:text-7xl">
                {result}
              </span>
            </div>
          ) : null}
        </div>
      )}

      {error ? (
        <p className="text-center text-sm text-red-300">{error}</p>
      ) : null}

      {preview ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full rounded-full bg-cyan-300 py-3 text-sm font-medium text-zinc-950"
        >
          Scan another photo
        </button>
      ) : null}

      {history.length > 0 ? (
        <div className="grid grid-cols-3 gap-2">
          {history.map((scan) => (
            <button
              key={scan.id}
              type="button"
              className="relative overflow-hidden rounded-2xl border border-white/10"
              onClick={() => {
                setMode(scan.mode);
                setPreview(scan.imageDataUrl);
                setResult(scan.result);
                setBusy(false);
                setError("");
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={scan.imageDataUrl} alt="" className="h-24 w-full object-cover" />
              <span className="absolute inset-x-0 bottom-0 bg-black/55 py-1 text-center text-[11px] font-bold tracking-widest text-cyan-300">
                {scan.result}
              </span>
            </button>
          ))}
        </div>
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
