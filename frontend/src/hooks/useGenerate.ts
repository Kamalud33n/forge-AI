"use client";
import { useState, useCallback, useRef } from "react";
import type { SSEEvent, AgentStatus, GeneratedFile, Plan, AgentName } from "@/types";

const AGENT_LABELS: Record<AgentName, string> = {
  planner: "Planner",
  ui: "UI Designer",
  content: "Copywriter",
  code: "Code Generator",
  qa: "QA Engineer",
  writer: "File Writer",
};

const AGENT_ORDER: AgentName[] = ["planner", "ui", "content", "code", "qa", "writer"];

export function useGenerate() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [agents, setAgents] = useState<AgentStatus[]>(
    AGENT_ORDER.map((name) => ({ name, label: AGENT_LABELS[name], status: "idle" }))
  );
  const [plan, setPlan] = useState<Plan | null>(null);
  const [files, setFiles] = useState<GeneratedFile[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const setAgentStatus = useCallback(
    (name: AgentName, status: AgentStatus["status"], message?: string) => {
      setAgents((prev) =>
        prev.map((a) => (a.name === name ? { ...a, status, message } : a))
      );
    },
    []
  );

  const inferLanguage = (filename: string): string => {
    if (filename.endsWith(".tsx") || filename.endsWith(".ts")) return "typescript";
    if (filename.endsWith(".json")) return "json";
    if (filename.endsWith(".css")) return "css";
    if (filename.endsWith(".md")) return "markdown";
    return "plaintext";
  };

  const generate = useCallback(
    async (prompt: string) => {
      if (isGenerating) return;

      // Reset state
      setIsGenerating(true);
      setError(null);
      setPlan(null);
      setFiles([]);
      setSessionId(null);
      setAgents(AGENT_ORDER.map((name) => ({ name, label: AGENT_LABELS[name], status: "idle" })));

      abortRef.current = new AbortController();

      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt }),
          signal: abortRef.current.signal,
        });

        if (!res.ok) throw new Error(`Server error: ${res.status}`);
        if (!res.body) throw new Error("No response body");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const payload = line.slice(6).trim();
            if (payload === "[DONE]") break;

            try {
              const event: SSEEvent = JSON.parse(payload);
              handleEvent(event);
            } catch {
              // ignore malformed lines
            }
          }
        }
      } catch (err: unknown) {
        if ((err as Error).name !== "AbortError") {
          setError((err as Error).message);
        }
      } finally {
        setIsGenerating(false);
      }

      function handleEvent(event: SSEEvent) {
        switch (event.type) {
          case "progress":
            if (event.agent) setAgentStatus(event.agent, "running", event.message);
            // Mark previous agents as done
            if (event.agent) {
              const idx = AGENT_ORDER.indexOf(event.agent);
              AGENT_ORDER.slice(0, idx).forEach((a) => setAgentStatus(a, "done"));
            }
            break;
          case "plan":
            setPlan(event.data as unknown as Plan);
            setAgentStatus("planner", "done");
            break;
          case "file":
            if (event.name && event.content !== undefined) {
              setFiles((prev) => [
                ...prev,
                {
                  name: event.name!,
                  content: event.content!,
                  language: inferLanguage(event.name!),
                },
              ]);
            }
            break;
          case "done":
            setSessionId(event.session_id ?? null);
            AGENT_ORDER.forEach((a) => setAgentStatus(a, "done"));
            break;
          case "error":
            setError(event.message ?? "Unknown error");
            break;
        }
      }
    },
    [isGenerating, setAgentStatus]
  );

  const abort = useCallback(() => {
    abortRef.current?.abort();
    setIsGenerating(false);
  }, []);

  return { generate, abort, isGenerating, agents, plan, files, sessionId, error };
}
