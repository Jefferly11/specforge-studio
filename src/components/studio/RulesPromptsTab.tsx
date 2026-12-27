"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, FileCode2 } from "lucide-react";
import type { BlueprintDocuments, BlueprintProject } from "@/lib/agent/schema";
import { MOTION_SPRINGS } from "@/lib/motion-tokens";

interface RulesPromptsTabProps {
  project: BlueprintProject;
  onUpdateDocument: (key: keyof BlueprintDocuments, value: string) => void;
}

const RULE_FILES: { key: keyof BlueprintDocuments; filename: string; role: string }[] = [
  { key: "promptsMd", filename: "prompts.md", role: "4-Stage Outside-In Build Prompts" },
  { key: "geminiMd", filename: "GEMINI.md", role: "Google Antigravity / Gemini Rules" },
  { key: "cursorRules", filename: ".cursorrules", role: "Cursor IDE Project Rules" },
  { key: "claudeMd", filename: "CLAUDE.md", role: "Claude Code Project Guide" },
  { key: "readmeMd", filename: "README.md", role: "Ringkasan Paket Blueprint" },
];

export function RulesPromptsTab({ project, onUpdateDocument }: RulesPromptsTabProps) {
  const [activeKey, setActiveKey] = useState<keyof BlueprintDocuments>("promptsMd");
  const [copied, setCopied] = useState(false);

  const activeFile = RULE_FILES.find((f) => f.key === activeKey) ?? RULE_FILES[0];
  const content = project.documents[activeKey];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      // Clipboard fallback
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="Berkas aturan AI IDE dan prompt bertahap"
        className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-surface p-2"
      >
        {RULE_FILES.map((file) => {
          const active = file.key === activeKey;
          return (
            <button
              key={file.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveKey(file.key)}
              className={`relative min-h-[42px] rounded-lg px-3.5 py-2 font-mono text-xs font-semibold transition-colors ${
                active ? "text-primary-foreground" : "text-muted hover:text-ink"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="rules-subtab-pill"
                  transition={MOTION_SPRINGS.tabIndicator}
                  className="absolute inset-0 rounded-lg bg-primary"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
                {file.filename}
              </span>
            </button>
          );
        })}
      </div>

      <section className="rounded-xl border border-border bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div>
            <p className="font-mono text-xs font-bold text-ink">{activeFile.filename}</p>
            <p className="text-xs text-muted">{activeFile.role}</p>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-border bg-surface-subtle px-3.5 text-xs font-semibold text-ink hover:border-primary"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                <span>Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Salin {activeFile.filename}</span>
              </>
            )}
          </button>
        </div>

        <div className="p-4">
          <label htmlFor="rules-editor" className="sr-only">
            Editor teks {activeFile.filename}
          </label>
          <textarea
            id="rules-editor"
            value={content}
            onChange={(e) => onUpdateDocument(activeKey, e.target.value)}
            rows={18}
            className="w-full rounded-lg border border-border bg-background p-4 font-mono text-xs leading-relaxed text-ink"
          />
        </div>
      </section>
    </div>
  );
}
