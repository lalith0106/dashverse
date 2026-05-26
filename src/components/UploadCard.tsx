"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export function UploadCard() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const upload = useCallback(
    async (file: File) => {
      setStatus("uploading");
      setError(null);
      const form = new FormData();
      form.append("file", file);
      try {
        const res = await fetch("/api/dashboards", {
          method: "POST",
          body: form,
        });
        const data = (await res.json().catch(() => ({}))) as {
          url?: string;
          error?: string;
        };
        if (!res.ok || !data.url) {
          setStatus("error");
          setError(data.error ?? `Upload failed (${res.status}).`);
          return;
        }
        router.push(data.url);
      } catch (err) {
        setStatus("error");
        setError((err as Error).message);
      }
    },
    [router],
  );

  return (
    <div className="w-full">
      <label
        htmlFor="csv-input"
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const f = e.dataTransfer.files?.[0];
          if (f) void upload(f);
        }}
        className={`block cursor-pointer rounded-xl border-2 border-dashed px-6 py-10 text-center transition
          ${
            dragOver
              ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30"
              : "border-neutral-300 dark:border-neutral-700 hover:border-neutral-400"
          }`}
      >
        <p className="text-base font-medium text-neutral-800 dark:text-neutral-100">
          {status === "uploading"
            ? "Uploading…"
            : "Drop a CSV here, or click to choose"}
        </p>
        <p className="text-xs text-neutral-500 mt-1">
          Max 5 MB. First row is treated as headers.
        </p>
        <input
          id="csv-input"
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void upload(f);
          }}
          disabled={status === "uploading"}
        />
      </label>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
