"use client";
import type { Plan } from "@/types";

interface Props {
  plan: Plan;
}

export default function PlanCard({ plan }: Props) {
  return (
    <div className="rounded-xl border border-surface-3 bg-surface-1 p-4 space-y-3 animate-fade-in">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">{plan.business}</h3>
        <span className="text-xs px-2 py-0.5 rounded-full bg-accent/20 text-accent font-medium">
          {plan.app_type}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <p className="text-white/30 mb-1">Theme</p>
          <p className="text-white/70">{plan.theme}</p>
        </div>
        <div>
          <p className="text-white/30 mb-1">Tone</p>
          <p className="text-white/70">{plan.tone}</p>
        </div>
        <div>
          <p className="text-white/30 mb-1">Audience</p>
          <p className="text-white/70 truncate">{plan.target_audience}</p>
        </div>
        <div>
          <p className="text-white/30 mb-1">Color</p>
          <div className="flex items-center gap-1.5">
            <div
              className="w-3 h-3 rounded-full border border-white/10"
              style={{ background: plan.primary_color }}
            />
            <p className="text-white/70 font-mono">{plan.primary_color}</p>
          </div>
        </div>
      </div>

      <div>
        <p className="text-white/30 text-xs mb-1.5">Sections</p>
        <div className="flex flex-wrap gap-1.5">
          {plan.sections?.map((s) => (
            <span key={s} className="text-xs px-2 py-0.5 rounded bg-surface-3 text-white/60">
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
