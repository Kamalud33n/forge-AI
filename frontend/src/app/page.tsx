"use client";
import { useState } from "react";
import { Sparkles, Square, Zap, ChevronRight } from "lucide-react";
import { useGenerate } from "@/hooks/useGenerate";
import AgentPipeline from "@/components/AgentPipeline";
import PlanCard from "@/components/PlanCard";
import FileExplorer from "@/components/FileExplorer";
import DownloadButton from "@/components/DownloadButton";
import dynamic from "next/dynamic";

const CodeEditor = dynamic(() => import("@/components/CodeEditor"), { ssr: false });

const EXAMPLES = [
  "A modern SaaS landing page for a project management tool with dark theme, feature grid, pricing table, and CTA section",
  "A bakery website with warm tones, product showcase, testimonials, and WhatsApp contact button",
  "A gym fitness app landing page with bold dark theme, membership plans, trainer profiles, and Instagram feed section",
  "A fintech dashboard landing page with clean minimal design, stats, feature breakdown, and waitlist signup",
];

type Tab = "code" | "preview";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [activeFile, setActiveFile] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("code");
  const { generate, abort, isGenerating, agents, plan, files, sessionId, error } = useGenerate();

  const activeFileObj = files.find((f) => f.name === activeFile) ?? files[0] ?? null;
  if (!activeFile && files.length > 0 && !activeFile) {
    setActiveFile(files[0].name);
  }

  const handleSubmit = () => {
    if (!prompt.trim() || isGenerating) return;
    generate(prompt);
  };

  const hasOutput = files.length > 0 || plan !== null || isGenerating;

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-surface-0">
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header className="flex-shrink-0 flex items-center justify-between px-6 py-3 border-b border-surface-3 bg-surface-1">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-white tracking-tight">Forge AI</span>
          <span className="text-xs px-1.5 py-0.5 rounded bg-surface-3 text-white/40 font-mono">
            v0.1
          </span>
        </div>

        <div className="flex items-center gap-3">
          {files.length > 0 && (
            <span className="text-xs text-white/30">
              {files.length} file{files.length !== 1 ? "s" : ""} generated
            </span>
          )}
          <DownloadButton files={files} sessionId={sessionId} />
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* ── Left Sidebar ──────────────────────────────────────────────── */}
        <aside className="w-64 flex-shrink-0 flex flex-col border-r border-surface-3 bg-surface-1 overflow-hidden">
          {/* Prompt area */}
          <div className="p-4 border-b border-surface-3">
            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSubmit();
                }}
                placeholder="Describe your app…"
                rows={4}
                className="w-full bg-surface-2 border border-surface-4 rounded-xl p-3 text-sm text-white placeholder-white/20 resize-none outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all font-sans leading-relaxed"
              />
              <button
                onClick={isGenerating ? abort : handleSubmit}
                disabled={!prompt.trim() && !isGenerating}
                className={`mt-2 w-full flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-medium transition-all ${
                  isGenerating
                    ? "bg-surface-3 text-rose border border-rose/30 hover:bg-rose/10"
                    : "bg-accent hover:bg-accent-hover text-white disabled:opacity-30 disabled:cursor-not-allowed"
                }`}
              >
                {isGenerating ? (
                  <>
                    <Square className="w-3.5 h-3.5" />
                    Stop
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    Generate
                    <span className="text-white/40 text-xs">⌘↵</span>
                  </>
                )}
              </button>
            </div>

            {/* Examples */}
            {!hasOutput && (
              <div className="mt-3">
                <p className="text-xs text-white/25 mb-2">Examples</p>
                <div className="flex flex-col gap-1">
                  {EXAMPLES.map((ex, i) => (
                    <button
                      key={i}
                      onClick={() => setPrompt(ex)}
                      className="text-left text-xs text-white/35 hover:text-white/65 hover:bg-surface-2 rounded-lg px-2 py-1.5 transition-colors leading-snug flex items-start gap-1.5"
                    >
                      <ChevronRight className="w-3 h-3 mt-0.5 flex-shrink-0 text-white/20" />
                      <span className="line-clamp-2">{ex}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Agent pipeline */}
          <div className="p-4 border-b border-surface-3">
            <AgentPipeline agents={agents} />
          </div>

          {/* Plan card */}
          {plan && (
            <div className="p-4 overflow-y-auto">
              <PlanCard plan={plan} />
            </div>
          )}
        </aside>

        {/* ── Main Panel ────────────────────────────────────────────────── */}
        <main className="flex flex-1 overflow-hidden">
          {!hasOutput ? (
            /* Empty state */
            <div className="flex-1 flex flex-col items-center justify-center gap-6 text-center p-8">
              <div className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-accent/60" />
              </div>
              <div>
                <h1 className="text-2xl font-semibold text-white/80 mb-2">
                  Build anything with AI
                </h1>
                <p className="text-white/30 text-sm max-w-sm leading-relaxed">
                  Describe your app idea in plain English and watch Forge generate
                  a complete Next.js + Tailwind codebase in seconds.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-3 text-xs text-white/30 max-w-sm w-full">
                {["React + TypeScript", "Tailwind CSS", "Multi-Agent AI"].map((tag) => (
                  <div key={tag} className="rounded-lg border border-surface-3 px-3 py-2">
                    {tag}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex overflow-hidden">
              {/* File explorer */}
              <div className="w-52 flex-shrink-0 border-r border-surface-3 bg-surface-1 overflow-y-auto">
                <div className="p-3">
                  <p className="text-xs font-medium text-white/25 uppercase tracking-widest mb-2 px-1">
                    Files
                  </p>
                  <FileExplorer
                    files={files}
                    activeFile={activeFile}
                    onSelect={setActiveFile}
                  />

                  {/* Loading skeleton */}
                  {isGenerating && files.length < 3 && (
                    <div className="space-y-1.5 mt-2">
                      {[80, 120, 100, 90].map((w, i) => (
                        <div
                          key={i}
                          className="shimmer h-6 rounded"
                          style={{ width: w }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Editor / Preview area */}
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Tab bar */}
                <div className="flex items-center gap-1 px-4 py-2 border-b border-surface-3 bg-surface-1">
                  {(["code", "preview"] as Tab[]).map((t) => (
                    <button
                      key={t}
                      onClick={() => setTab(t)}
                      className={`px-3 py-1.5 rounded-lg text-sm transition-all capitalize ${
                        tab === t
                          ? "bg-surface-3 text-white"
                          : "text-white/30 hover:text-white/60"
                      }`}
                    >
                      {t}
                    </button>
                  ))}

                  {activeFileObj && (
                    <span className="ml-auto text-xs text-white/25 font-mono">
                      {activeFileObj.name}
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 overflow-hidden bg-surface-1">
                  {tab === "code" ? (
                    <CodeEditor file={activeFileObj} />
                  ) : (
                    <PreviewPane sessionId={sessionId} isGenerating={isGenerating} />
                  )}
                </div>

                {/* Error bar */}
                {error && (
                  <div className="flex-shrink-0 px-4 py-2 bg-rose/10 border-t border-rose/20 text-rose text-sm">
                    ⚠ {error}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function PreviewPane({
  sessionId,
  isGenerating,
}: {
  sessionId: string | null;
  isGenerating: boolean;
}) {
  if (isGenerating) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 text-white/20">
        <div className="w-8 h-8 rounded-full border-2 border-accent/30 border-t-accent animate-spin" />
        <p className="text-sm">Generating your app…</p>
      </div>
    );
  }

  if (!sessionId) {
    return (
      <div className="flex items-center justify-center h-full text-white/20 text-sm">
        Preview will appear after generation
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full items-center justify-center gap-4 p-8">
      <div className="rounded-xl border border-surface-3 bg-surface-2 p-6 max-w-md text-center space-y-3">
        <div className="w-10 h-10 rounded-xl bg-jade/10 border border-jade/20 flex items-center justify-center mx-auto">
          <Zap className="w-5 h-5 text-jade" />
        </div>
        <h3 className="text-white font-semibold">App Generated!</h3>
        <p className="text-white/40 text-sm leading-relaxed">
          Your app is ready. Download the ZIP and run{" "}
          <code className="bg-surface-3 px-1.5 py-0.5 rounded font-mono text-xs text-accent">
            npm install && npm run dev
          </code>{" "}
          to see it live.
        </p>
        <div className="text-xs font-mono text-white/20 bg-surface-1 rounded-lg px-3 py-2">
          Session: {sessionId}
        </div>
      </div>
    </div>
  );
}
