"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  GitCompare,
  RefreshCw,
  SlidersHorizontal,
  XCircle,
} from "lucide-react";
import type { BlueprintProject } from "@/lib/agent/schema";
import { auditBlueprint, autoFixDesignTokens } from "@/lib/auditor";
import {
  generateSectionImproviseProposal,
  type ImproviseProposal,
} from "@/lib/agent/pipeline";
import { computeLineDiff } from "@/lib/diff";
import { QUICK_IMPROVISE_ACTIONS } from "@/data/presets";

interface ImproviserAuditPanelProps {
  project: BlueprintProject;
  onApplyAutoFix: (nextTokens: BlueprintProject["designTokens"]) => void;
  onApplyProposal: (proposal: ImproviseProposal) => void;
}

export function ImproviserAuditPanel({
  project,
  onApplyAutoFix,
  onApplyProposal,
}: ImproviserAuditPanelProps) {
  const audit = useMemo(() => auditBlueprint(project), [project]);
  const [target, setTarget] = useState<"prd" | "design" | "flowchart">("prd");
  const [instruction, setInstruction] = useState("");
  const [proposal, setProposal] = useState<ImproviseProposal | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const hasAutoFixable = audit.checks.some((c) => c.autoFixable);

  const handleGenerateProposal = (
    chosenTarget: "prd" | "design" | "flowchart",
    chosenInstruction: string
  ) => {
    if (!chosenInstruction.trim()) {
      setValidationError("Tulis arahan improvisasi atau pilih salah satu tombol cepat di atas.");
      return;
    }
    setValidationError(null);
    const prop = generateSectionImproviseProposal(project, chosenTarget, chosenInstruction);
    setProposal(prop);
  };

  const diffLines = useMemo(() => {
    if (!proposal) return [];
    return computeLineDiff(proposal.beforeText, proposal.afterText);
  }, [proposal]);

  const metrics = [
    { label: "Spesifisitas PRD", val: audit.score.prdSpecificity },
    { label: "Kontras WCAG", val: audit.score.contrastCompliance },
    { label: "Kelengkapan Flow", val: audit.score.flowCompleteness },
    { label: "Anti-Generik", val: audit.score.antiGeneric },
  ];

  return (
    <div className="space-y-5">
      {/* Blueprint Health Audit */}
      <section className="rounded-xl border border-border bg-surface p-4">
        <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
          <div>
            <p className="font-mono text-[11px] font-semibold text-primary">
              AGENT 4 · LIVE AUDITOR
            </p>
            <h2 className="font-display text-base font-bold text-ink">
              Blueprint Health Score
            </h2>
          </div>
          <div className="rounded-xl border border-border bg-surface-subtle px-3 py-1.5 text-right">
            <span className="font-mono text-xl font-bold text-ink">{audit.score.overall}</span>
            <span className="font-mono text-xs text-muted">/100</span>
          </div>
        </div>

        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          {metrics.map((m) => (
            <div key={m.label} className="rounded-lg border border-border bg-background p-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-muted">{m.label}</span>
                <span className="font-mono font-bold text-ink">{m.val}</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${m.val}%`,
                    backgroundColor:
                      m.val >= 85
                        ? "var(--success)"
                        : m.val >= 65
                          ? "var(--warning)"
                          : "var(--danger)",
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <ul className="mt-3.5 space-y-1.5">
          {audit.checks.map((chk) => (
            <li
              key={chk.id}
              className="flex items-start gap-2 rounded-lg border border-border bg-background px-2.5 py-2 text-xs"
            >
              {chk.status === "pass" ? (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" aria-hidden="true" />
              ) : chk.status === "warn" ? (
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
              ) : (
                <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-danger" aria-hidden="true" />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{chk.label}</p>
                <p className="text-[11px] text-muted">{chk.detail}</p>
              </div>
            </li>
          ))}
        </ul>

        {hasAutoFixable && (
          <button
            type="button"
            onClick={() => onApplyAutoFix(autoFixDesignTokens(project.designTokens))}
            className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-secondary px-4 text-xs font-semibold text-secondary-foreground hover:bg-secondary-hover"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Auto-Fix Issue Kontras & Palet</span>
          </button>
        )}
      </section>

      {/* Inline Section Improviser with Before/After Diff */}
      <section className="rounded-xl border border-border bg-surface p-4">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <SlidersHorizontal className="h-4 w-4 text-secondary" aria-hidden="true" />
          <div>
            <h2 className="font-display text-base font-bold text-ink">
              Inline Section Improviser
            </h2>
            <p className="text-xs text-muted">
              Revisi terarah dengan pratinjau Before/After Diff sebelum diterapkan.
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {QUICK_IMPROVISE_ACTIONS.map((act) => (
            <button
              key={act.id}
              type="button"
              onClick={() => {
                setTarget(act.target);
                setInstruction(act.instruction);
                handleGenerateProposal(act.target, act.instruction);
              }}
              className="min-h-[38px] rounded-lg border border-border bg-background px-2.5 py-1.5 text-left text-xs font-medium text-ink transition-colors hover:border-secondary hover:text-secondary"
            >
              {act.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleGenerateProposal(target, instruction);
          }}
          className="mt-3.5 space-y-2.5"
        >
          <div>
            <label htmlFor="improvise-target" className="block text-xs font-semibold text-ink">
              Dokumen Target
            </label>
            <select
              id="improvise-target"
              value={target}
              onChange={(e) => setTarget(e.target.value as "prd" | "design" | "flowchart")}
              className="mt-1 min-h-[42px] w-full rounded-lg border border-border bg-background px-3 text-xs text-ink"
            >
              <option value="prd">PRD.md (Spesifikasi & Fitur)</option>
              <option value="design">design.md & Token Warna/Font</option>
              <option value="flowchart">sitemap.md & Node Flowchart</option>
            </select>
          </div>

          <div>
            <label htmlFor="improvise-instruction" className="block text-xs font-semibold text-ink">
              Instruksi Penyempurnaan
            </label>
            <textarea
              id="improvise-instruction"
              rows={3}
              value={instruction}
              onChange={(e) => {
                setInstruction(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="Contoh: Tambahkan alur verifikasi pembayaran dan validasi form..."
              className="mt-1 w-full rounded-lg border border-border bg-background p-2.5 text-xs text-ink"
            />
            {validationError && (
              <p role="alert" className="mt-1 text-xs text-danger">
                {validationError}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Buat Pratinjau Before/After Diff</span>
          </button>
        </form>

        {/* Before/After Diff Box */}
        {proposal && (
          <div className="mt-4 space-y-3 rounded-xl border border-secondary bg-background p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[11px] font-bold text-secondary">
                BEFORE / AFTER DIFF
              </p>
              <span className="font-mono text-[10px] text-muted">{proposal.target.toUpperCase()}</span>
            </div>
            <p className="text-xs font-semibold text-ink">{proposal.title}</p>

            <div className="max-h-52 overflow-auto rounded-lg border border-border bg-surface p-2 font-mono text-[11px] leading-relaxed">
              {diffLines.map((line, i) => (
                <div
                  key={i}
                  className={`whitespace-pre-wrap px-1.5 py-0.5 ${
                    line.type === "add"
                      ? "bg-success-bg text-success"
                      : line.type === "remove"
                        ? "bg-danger-bg text-danger line-through"
                        : "text-muted"
                  }`}
                >
                  {line.type === "add" ? "+ " : line.type === "remove" ? "- " : "  "}
                  {line.text || " "}
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onApplyProposal(proposal);
                  setProposal(null);
                  setInstruction("");
                }}
                className="min-h-[42px] flex-1 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
              >
                Terapkan (Simpan Versi Baru)
              </button>
              <button
                type="button"
                onClick={() => setProposal(null)}
                className="min-h-[42px] rounded-lg border border-border bg-surface px-3 text-xs font-medium text-ink hover:bg-surface-subtle"
              >
                Batalkan
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
