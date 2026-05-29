"use client";
import { CheckCircle2, Circle, Loader2, AlertCircle, Cpu, Layout, FileText, Code2, ShieldCheck, Save } from "lucide-react";
import type { AgentStatus, AgentName } from "@/types";

const ICONS: Record<AgentName, React.ComponentType<{ className?: string }>> = {
  planner: Cpu,
  ui: Layout,
  content: FileText,
  code: Code2,
  qa: ShieldCheck,
  writer: Save,
};

interface Props {
  agents: AgentStatus[];
}

export default function AgentPipeline({ agents }: Props) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-xs font-medium text-white/30 uppercase tracking-widest mb-2 px-1">
        Agent Pipeline
      </p>
      {agents.map((agent, i) => {
        const Icon = ICONS[agent.name];
        return (
          <div key={agent.name} className="relative">
            {/* Connector line */}
            {i < agents.length - 1 && (
              <div
                className={`absolute left-[19px] top-[36px] w-px h-[12px] transition-colors duration-500 ${
                  agent.status === "done" ? "bg-accent/60" : "bg-surface-4"
                }`}
              />
            )}
            <div
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-300 ${
                agent.status === "running"
                  ? "bg-accent/10 border border-accent/30"
                  : agent.status === "done"
                  ? "bg-surface-2 border border-surface-3"
                  : "border border-transparent"
              }`}
            >
              {/* Status icon */}
              <div className="flex-shrink-0">
                {agent.status === "idle" && (
                  <Circle className="w-4 h-4 text-white/20" />
                )}
                {agent.status === "running" && (
                  <Loader2 className="w-4 h-4 text-accent agent-active animate-spin" />
                )}
                {agent.status === "done" && (
                  <CheckCircle2 className="w-4 h-4 text-jade" />
                )}
                {agent.status === "error" && (
                  <AlertCircle className="w-4 h-4 text-rose" />
                )}
              </div>

              {/* Agent info */}
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <Icon
                  className={`w-3.5 h-3.5 flex-shrink-0 ${
                    agent.status === "running" ? "text-accent" : "text-white/40"
                  }`}
                />
                <span
                  className={`text-sm font-medium truncate ${
                    agent.status === "running"
                      ? "text-white"
                      : agent.status === "done"
                      ? "text-white/70"
                      : "text-white/30"
                  }`}
                >
                  {agent.label}
                </span>
              </div>
            </div>

            {/* Running message */}
            {agent.status === "running" && agent.message && (
              <p className="text-xs text-accent/70 pl-10 pb-1 truncate">{agent.message}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
