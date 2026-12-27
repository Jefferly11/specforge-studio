"use client";

import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Circle, Loader2 } from "lucide-react";
import type { AgentStepUpdate } from "@/lib/agent/pipeline";
import { MOTION_DURATIONS, MOTION_EASINGS, MOTION_STAGGER } from "@/lib/motion-tokens";

interface AgentPipelineTraceProps {
  steps: AgentStepUpdate[];
  fallbackNotice?: string | null;
}

export function AgentPipelineTrace({ steps, fallbackNotice }: AgentPipelineTraceProps) {
  if (steps.length === 0) return null;

  return (
    <section
      aria-label="Progres 4-Agent Anti-Generic Pipeline"
      className="rounded-2xl border border-border bg-surface p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <h2 className="font-display text-base font-bold text-ink">
          4-Agent Anti-Generic Blueprint Pipeline
        </h2>
        <span className="font-mono text-xs text-primary">
          {steps.filter((s) => s.status === "done").length}/{steps.length} tahap selesai
        </span>
      </div>

      {fallbackNotice && (
        <div
          role="status"
          className="mt-3 flex items-start gap-2 rounded-lg border border-warning bg-warning-bg px-3 py-2.5 text-xs text-warning"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{fallbackNotice}</span>
        </div>
      )}

      <ol className="mt-3.5 grid gap-2.5 md:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <motion.li
            key={step.agentId}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: MOTION_DURATIONS.pipelineStep,
              delay: index * MOTION_STAGGER.tight,
              ease: MOTION_EASINGS.editorialOut,
            }}
            className={`rounded-xl border p-3.5 transition-colors ${
              step.status === "running"
                ? "border-primary bg-surface-subtle"
                : step.status === "done"
                  ? "border-border bg-background"
                  : "border-border bg-surface opacity-75"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold text-muted">
                0{index + 1}
              </span>
              {step.status === "done" ? (
                <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
              ) : step.status === "running" ? (
                <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden="true" />
              ) : (
                <Circle className="h-4 w-4 text-muted" aria-hidden="true" />
              )}
            </div>
            <p className="mt-2 font-display text-xs font-bold text-ink">{step.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">{step.note}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
