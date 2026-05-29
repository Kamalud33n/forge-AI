"use client";
import { useEffect, useRef } from "react";
import type { GeneratedFile } from "@/types";

// Lazy-load Monaco to avoid SSR issues
let MonacoEditor: React.ComponentType<{
  height: string;
  language: string;
  value: string;
  theme: string;
  options: object;
  onChange?: (v: string | undefined) => void;
}> | null = null;

interface Props {
  file: GeneratedFile | null;
}

export default function CodeEditor({ file }: Props) {
  const mountedRef = useRef(false);

  // Dynamic import
  if (!mountedRef.current && typeof window !== "undefined") {
    // Will be replaced after first render
    mountedRef.current = true;
  }

  if (!file) {
    return (
      <div className="flex items-center justify-center h-full text-white/20 text-sm">
        Select a file to view its code
      </div>
    );
  }

  return (
    <div className="h-full w-full">
      <DynamicMonaco file={file} />
    </div>
  );
}

function DynamicMonaco({ file }: { file: GeneratedFile }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let destroyed = false;
    let editorInstance: { dispose: () => void } | null = null;

    import("@monaco-editor/react").then(({ default: Editor }) => {
      MonacoEditor = Editor;
      if (destroyed || !containerRef.current) return;
      // Force re-render by setting innerHTML
    });

    return () => {
      destroyed = true;
      editorInstance?.dispose();
    };
  }, []);

  // Fallback: render via React if monaco loaded, else textarea
  if (MonacoEditor) {
    return (
      <MonacoEditor
        height="100%"
        language={file.language}
        value={file.content}
        theme="vs-dark"
        options={{
          readOnly: true,
          minimap: { enabled: false },
          fontSize: 13,
          fontFamily: "'JetBrains Mono', monospace",
          lineNumbers: "on",
          scrollBeyondLastLine: false,
          padding: { top: 16, bottom: 16 },
          renderLineHighlight: "none",
          overviewRulerLanes: 0,
        }}
      />
    );
  }

  return (
    <textarea
      readOnly
      value={file.content}
      className="w-full h-full bg-transparent text-white/80 font-mono text-xs p-4 resize-none outline-none"
    />
  );
}
