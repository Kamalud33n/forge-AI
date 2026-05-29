"use client";
import { useState } from "react";
import { Download } from "lucide-react";
import type { GeneratedFile } from "@/types";

interface Props {
  files: GeneratedFile[];
  sessionId: string | null;
}

export default function DownloadButton({ files, sessionId }: Props) {
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    if (files.length === 0) return;
    setLoading(true);
    try {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      for (const file of files) {
        zip.file(file.name, file.content);
      }
      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `generated-app-${sessionId ?? "export"}.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Fallback: plain JSON if jszip fails
      const blob = new Blob(
        [JSON.stringify(Object.fromEntries(files.map((f) => [f.name, f.content])), null, 2)],
        { type: "application/json" }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `generated-app-${sessionId ?? "export"}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={files.length === 0 || loading}
      className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-surface-4 bg-surface-2 text-white/60 hover:text-white hover:border-accent/40 hover:bg-accent/10 transition-all text-sm disabled:opacity-30 disabled:cursor-not-allowed"
    >
      <Download className="w-3.5 h-3.5" />
      {loading ? "Zipping…" : "Download ZIP"}
    </button>
  );
}