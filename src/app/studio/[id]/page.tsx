"use client";

import { use, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Columns2,
  Download,
  FileCode2,
  FileText,
  GitBranch,
  History,
  Palette,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type {
  BlueprintDocuments,
  BlueprintProject,
  DesignTokens,
  FlowEdgeItem,
  FlowNodeItem,
} from "@/lib/agent/schema";
import type { ImproviseProposal } from "@/lib/agent/pipeline";
import { auditBlueprint } from "@/lib/auditor";
import { getProjectById, saveProject } from "@/lib/db";
import { syncDesignMarkdown } from "@/lib/designDocSync";
import { syncSitemapMarkdown } from "@/lib/flowchart";
import { MOTION_SPRINGS } from "@/lib/motion-tokens";
import { PrdWorkspaceTab } from "@/components/studio/PrdWorkspaceTab";
import { DesignPlaygroundTab } from "@/components/studio/DesignPlaygroundTab";
import { FlowchartStudioTab } from "@/components/studio/FlowchartStudioTab";
import { RulesPromptsTab } from "@/components/studio/RulesPromptsTab";
import { ImproviserAuditPanel } from "@/components/studio/ImproviserAuditPanel";
import { ExportZipModal } from "@/components/studio/ExportZipModal";

type StudioTabId = "prd" | "design" | "flowchart" | "rules";

const STUDIO_TABS: { id: StudioTabId; label: string; icon: typeof FileText }[] = [
  { id: "prd", label: "PRD.md", icon: FileText },
  { id: "design", label: "Design Playground", icon: Palette },
  { id: "flowchart", label: "Interactive Flowchart", icon: GitBranch },
  { id: "rules", label: "Rules & Prompts", icon: FileCode2 },
];

export default function StudioWorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [project, setProject] = useState<BlueprintProject | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<StudioTabId>("design");
  const [splitView, setSplitView] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [mobileAuditOpen, setMobileAuditOpen] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getProjectById(id)
      .then((found) => {
        if (active) setProject(found ?? null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const audit = useMemo(() => (project ? auditBlueprint(project) : null), [project]);

  const persistUpdate = useCallback(
    async (nextProject: BlueprintProject, versionNote?: string) => {
      let toSave = nextProject;
      if (versionNote) {
        const nextVerNum = (nextProject.versions[nextProject.versions.length - 1]?.version ?? 1) + 1;
        toSave = {
          ...nextProject,
          currentVersion: nextVerNum,
          versions: [
            ...nextProject.versions,
            {
              version: nextVerNum,
              createdAt: new Date().toISOString(),
              note: versionNote,
              designTokens: structuredClone(nextProject.designTokens),
              flowchart: structuredClone(nextProject.flowchart),
              documents: structuredClone(nextProject.documents),
            },
          ],
        };
      }
      setProject(toSave);
      await saveProject(toSave);
      if (versionNote) {
        setSaveNotice(`Tersimpan sebagai v${toSave.currentVersion}: ${versionNote}`);
        setTimeout(() => setSaveNotice(null), 2600);
      }
    },
    []
  );

  const handleRename = (nextName: string) => {
    if (!project) return;
    void persistUpdate({ ...project, projectName: nextName });
  };

  const handleUpdatePrd = (nextPrdMd: string) => {
    if (!project) return;
    void persistUpdate({
      ...project,
      documents: { ...project.documents, prdMd: nextPrdMd },
    });
  };

  const handleUpdateTokens = (nextTokens: DesignTokens, versionNote?: string) => {
    if (!project) return;
    const nextDesignMd = syncDesignMarkdown(project.projectName, project.industry, nextTokens);
    void persistUpdate(
      {
        ...project,
        designTokens: nextTokens,
        documents: { ...project.documents, designMd: nextDesignMd },
      },
      versionNote
    );
  };

  const handleUpdateFlowchart = (
    nodes: FlowNodeItem[],
    edges: FlowEdgeItem[],
    versionNote?: string
  ) => {
    if (!project) return;
    const nextSitemapMd = syncSitemapMarkdown(project.projectName, nodes, edges);
    void persistUpdate(
      {
        ...project,
        flowchart: { nodes, edges },
        documents: { ...project.documents, sitemapMd: nextSitemapMd },
      },
      versionNote
    );
  };

  const handleUpdateDocument = (key: keyof BlueprintDocuments, value: string) => {
    if (!project) return;
    void persistUpdate({
      ...project,
      documents: { ...project.documents, [key]: value },
    });
  };

  const handleApplyProposal = (proposal: ImproviseProposal) => {
    if (!project) return;
    if (proposal.target === "prd") {
      void persistUpdate(
        {
          ...project,
          documents: { ...project.documents, prdMd: proposal.afterText },
        },
        proposal.title
      );
      setActiveTab("prd");
      return;
    }
    if (proposal.target === "design" && proposal.nextDesignTokens) {
      handleUpdateTokens(proposal.nextDesignTokens, proposal.title);
      setActiveTab("design");
      return;
    }
    if (proposal.target === "flowchart" && proposal.nextFlowchart) {
      handleUpdateFlowchart(
        proposal.nextFlowchart.nodes,
        proposal.nextFlowchart.edges,
        proposal.title
      );
      setActiveTab("flowchart");
    }
  };

  const handleRestoreVersion = (versionNum: number) => {
    if (!project) return;
    const found = project.versions.find((v) => v.version === versionNum);
    if (!found) return;
    void persistUpdate({
      ...project,
      currentVersion: found.version,
      designTokens: structuredClone(found.designTokens),
      flowchart: structuredClone(found.flowchart),
      documents: structuredClone(found.documents),
    });
    setSaveNotice(`Dipulihkan ke versi v${found.version} (${found.note}).`);
    setTimeout(() => setSaveNotice(null), 2600);
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-[1600px] px-4 py-10 sm:px-6 lg:px-8" aria-busy="true">
        <div className="h-14 w-72 rounded-xl bg-surface-subtle" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="h-[520px] rounded-xl border border-border bg-surface" />
          <div className="h-[520px] rounded-xl border border-border bg-surface" />
        </div>
      </main>
    );
  }

  if (!project || !audit) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-border bg-surface p-8">
          <h1 className="font-display text-2xl font-bold text-ink">
            Proyek blueprint tidak ditemukan
          </h1>
          <p className="mt-2 text-sm text-muted">
            ID proyek <code className="font-mono text-ink">{id}</code> belum tersimpan di IndexedDB browser ini atau sudah dihapus.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              Kembali ke Idea Composer
            </Link>
            <Link
              href="/studio/demo-dapur-bara-food"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-border bg-background px-5 text-sm font-semibold text-ink"
            >
              Buka Demo Dapur Bara Artisan
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1600px] space-y-5 px-4 py-5 sm:px-6 lg:px-8">
      {/* Studio Top Utility Bar */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Link
            href="/"
            aria-label="Kembali ke Idea Composer"
            className="inline-flex min-h-[42px] min-w-[42px] shrink-0 items-center justify-center rounded-lg border border-border bg-background text-ink hover:bg-surface-subtle"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="studio-project-title" className="sr-only">
                Judul proyek blueprint
              </label>
              <input
                id="studio-project-title"
                type="text"
                value={project.projectName}
                onChange={(e) => handleRename(e.target.value)}
                className="min-w-[180px] max-w-md rounded-md border border-transparent bg-transparent px-1 font-display text-xl font-bold tracking-tight text-ink hover:border-border focus:border-primary focus:bg-background sm:text-2xl"
              />
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold ${
                  audit.score.overall >= 85
                    ? "bg-success-bg text-success"
                    : "bg-warning-bg text-warning"
                }`}
              >
                Health {audit.score.overall}/100
              </span>
            </div>
            <p className="mt-0.5 truncate px-1 font-mono text-[11px] text-muted">
              {project.industry} · {project.targetStack}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Version History Selector */}
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-2.5">
            <History className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
            <label htmlFor="version-select" className="sr-only">
              Pilih riwayat versi blueprint
            </label>
            <select
              id="version-select"
              value={project.currentVersion}
              onChange={(e) => handleRestoreVersion(Number(e.target.value))}
              className="min-h-[40px] bg-transparent pr-1 font-mono text-xs font-medium text-ink"
            >
              {project.versions.map((v) => (
                <option key={v.version} value={v.version}>
                  v{v.version} ({v.note.slice(0, 22)})
                </option>
              ))}
            </select>
          </div>

          {/* Split Preview Toggle */}
          <button
            type="button"
            onClick={() => setSplitView((v) => !v)}
            aria-pressed={splitView}
            className={`hidden min-h-[42px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors xl:inline-flex ${
              splitView
                ? "border-primary bg-surface-subtle text-primary"
                : "border-border bg-background text-ink hover:bg-surface-subtle"
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Split Preview</span>
          </button>

          {/* Mobile Drawer Trigger for AI Improviser & Audit */}
          <button
            type="button"
            onClick={() => setMobileAuditOpen(true)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-border bg-surface-subtle px-3 text-xs font-semibold text-ink lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
            <span>Audit &amp; Improvise</span>
          </button>

          {/* Primary Download ZIP CTA */}
          <button
            type="button"
            onClick={() => setExportModalOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover sm:text-sm"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download ZIP</span>
          </button>
        </div>
      </section>

      {saveNotice && (
        <div
          role="status"
          className="rounded-lg border border-success bg-success-bg px-4 py-2 font-mono text-xs text-success"
        >
          {saveNotice}
        </div>
      )}

      {/* Workspace 4-Tab Bar */}
      <div
        role="tablist"
        aria-label="Ruang kerja blueprint 4 tab"
        className="flex gap-1.5 overflow-x-auto rounded-xl border border-border bg-surface p-1.5"
      >
        {STUDIO_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`relative inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                active ? "text-primary-foreground" : "text-muted hover:text-ink"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="studio-main-tab-pill"
                  transition={MOTION_SPRINGS.tabIndicator}
                  className="absolute inset-0 rounded-lg bg-primary"
                />
              )}
              <Icon className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true" strokeWidth={1.75} />
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Stage + Right AI Improviser & Audit Sidebar */}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_350px]">
        <div className="min-w-0">
          {activeTab === "prd" && (
            <PrdWorkspaceTab
              project={project}
              splitView={splitView}
              onUpdatePrd={handleUpdatePrd}
            />
          )}
          {activeTab === "design" && (
            <DesignPlaygroundTab
              project={project}
              splitView={splitView}
              onUpdateTokens={handleUpdateTokens}
            />
          )}
          {activeTab === "flowchart" && (
            <FlowchartStudioTab
              project={project}
              splitView={splitView}
              onUpdateFlowchart={handleUpdateFlowchart}
            />
          )}
          {activeTab === "rules" && (
            <RulesPromptsTab
              project={project}
              onUpdateDocument={handleUpdateDocument}
            />
          )}
        </div>

        {/* Desktop Sidebar */}
        <aside aria-label="Panel AI Improviser dan Audit Kualitas" className="hidden lg:block">
          <ImproviserAuditPanel
            project={project}
            onApplyAutoFix={(tokens) => handleUpdateTokens(tokens, "Auto-Fix Issue Audit")}
            onApplyProposal={handleApplyProposal}
          />
        </aside>
      </div>

      {/* Mobile Drawer for AI Improviser & Audit (< 1024px) */}
      <Dialog.Root open={mobileAuditOpen} onOpenChange={setMobileAuditOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px] lg:hidden" />
          <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto rounded-t-2xl border-t border-border bg-background p-4 shadow-2xl focus:outline-none lg:hidden">
            <div className="mb-3 flex items-center justify-between border-b border-border pb-2.5">
              <Dialog.Title className="font-display text-base font-bold text-ink">
                AI Improviser &amp; Health Audit
              </Dialog.Title>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Tutup panel audit"
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-border bg-surface text-ink"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </Dialog.Close>
            </div>
            <ImproviserAuditPanel
              project={project}
              onApplyAutoFix={(tokens) => handleUpdateTokens(tokens, "Auto-Fix Issue Audit")}
              onApplyProposal={(prop) => {
                handleApplyProposal(prop);
                setMobileAuditOpen(false);
              }}
            />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Export ZIP Dialog */}
      <ExportZipModal
        project={project}
        open={exportModalOpen}
        onOpenChange={setExportModalOpen}
      />
    </main>
  );
}
