"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Check, Copy, Edit3, Eye } from "lucide-react";
import type { BlueprintProject, FeaturePriority } from "@/lib/agent/schema";

interface PrdWorkspaceTabProps {
  project: BlueprintProject;
  splitView: boolean;
  onUpdatePrd: (nextPrdMd: string) => void;
}

export function PrdWorkspaceTab({
  project,
  splitView,
  onUpdatePrd,
}: PrdWorkspaceTabProps) {
  const [editMode, setEditMode] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState<"ALL" | FeaturePriority>("ALL");
  const [copied, setCopied] = useState(false);

  const filteredFeatures =
    priorityFilter === "ALL"
      ? project.features
      : project.features.filter((f) => f.priority === priorityFilter);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(project.documents.prdMd);
    } catch {
      // Clipboard API may be unavailable on non-HTTPS origins
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="space-y-5">
      {/* Structured MVP Priority Matrix */}
      <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-ink">
              Matriks Fitur MVP & Pemetaan Rute
            </h2>
            <p className="text-xs text-muted">
              Saring prioritas fitur untuk memastikan setiap fitur P0 terhubung ke halaman di flowchart.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter prioritas fitur">
            {(["ALL", "P0", "P1", "P2"] as const).map((prio) => (
              <button
                key={prio}
                type="button"
                onClick={() => setPriorityFilter(prio)}
                className={`min-h-[40px] rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  priorityFilter === prio
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted hover:text-ink"
                }`}
              >
                {prio === "ALL" ? `Semua (${project.features.length})` : prio}
              </button>
            ))}
          </div>
        </div>

        {filteredFeatures.length === 0 ? (
          <div className="mt-4 rounded-lg border border-dashed border-border bg-background p-6 text-center">
            <p className="text-sm font-medium text-ink">
              Belum ada fitur dengan prioritas {priorityFilter}.
            </p>
            <p className="mt-1 text-xs text-muted">
              Ubah filter ke Semua atau gunakan panel AI Improviser untuk menambah fitur baru.
            </p>
            <button
              type="button"
              onClick={() => setPriorityFilter("ALL")}
              className="mt-3 inline-flex min-h-[40px] items-center rounded-lg border border-border bg-surface px-3.5 text-xs font-semibold text-ink hover:border-primary"
            >
              Tampilkan Semua Fitur
            </button>
          </div>
        ) : (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {filteredFeatures.map((feat) => (
              <article
                key={feat.id}
                className="flex flex-col justify-between rounded-xl border border-border bg-background p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-muted">{feat.id}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded bg-surface-subtle px-2 py-0.5 font-mono text-[11px] text-ink">
                        {feat.linkedRoute}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                          feat.priority === "P0"
                            ? "bg-primary text-primary-foreground"
                            : "bg-surface-subtle text-ink"
                        }`}
                      >
                        {feat.priority}
                      </span>
                    </div>
                  </div>
                  <h3 className="mt-2 font-display text-sm font-bold text-ink">{feat.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{feat.summary}</p>
                </div>
                <p className="mt-3 border-t border-border pt-2.5 text-xs text-ink">
                  <span className="font-semibold">Kriteria:</span> {feat.acceptanceCriteria}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Document Viewer / Editor */}
      <section className="rounded-xl border border-border bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold text-ink">PRD.md</span>
            <span className="text-xs text-muted">
              {project.documents.prdMd.split(/\s+/).length} kata
            </span>
          </div>
          <div className="flex items-center gap-2">
            {!splitView && (
              <button
                type="button"
                onClick={() => setEditMode((v) => !v)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-border bg-surface-subtle px-3 text-xs font-medium text-ink hover:border-primary"
              >
                {editMode ? (
                  <>
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pratinjau</span>
                  </>
                ) : (
                  <>
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit Markdown</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-ink hover:bg-surface-subtle"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                  <span>Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Salin PRD</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className={splitView ? "grid divide-y divide-border lg:grid-cols-2 lg:divide-x lg:divide-y-0" : ""}>
          {(splitView || editMode) && (
            <div className="p-4">
              <label htmlFor="prd-markdown-editor" className="sr-only">
                Editor Markdown PRD.md
              </label>
              <textarea
                id="prd-markdown-editor"
                value={project.documents.prdMd}
                onChange={(e) => onUpdatePrd(e.target.value)}
                rows={22}
                className="w-full rounded-lg border border-border bg-background p-3.5 font-mono text-xs leading-relaxed text-ink"
              />
            </div>
          )}

          {(splitView || !editMode) && (
            <div className="blueprint-prose max-h-[680px] overflow-y-auto p-5 sm:p-6">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {project.documents.prdMd}
              </ReactMarkdown>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
