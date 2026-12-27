"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Copy,
  FolderOpen,
  Layers,
  Palette,
  Search,
  Trash2,
  GitBranch,
  FileArchive,
  CheckCircle2,
  ArrowUpRight,
  Compass,
  ExternalLink,
  X,
} from "lucide-react";
import {
  COMPLEXITY_OPTIONS,
  IDEA_PRESETS,
  STACK_OPTIONS,
  VIBE_OPTIONS,
} from "@/data/presets";
import {
  WEBSITE_REFERENCES,
  getWebsiteReferenceById,
  type WebsiteReference,
} from "@/data/websiteReferences";
import type { BlueprintProject } from "@/lib/agent/schema";
import { auditBlueprint } from "@/lib/auditor";
import { deleteProject, duplicateProject, getAllProjects, saveProject } from "@/lib/db";
import { runFourAgentPipeline } from "@/lib/agent/pipeline";
import { useStudioStore } from "@/store/useStudioStore";
import { ScrollUnfoldDossier } from "@/components/motion/ScrollUnfoldDossier";
import { TiltBlueprintCard } from "@/components/motion/TiltBlueprintCard";
import { MoodboardExtractor } from "@/components/composer/MoodboardExtractor";
import { AgentPipelineTrace } from "@/components/composer/AgentPipelineTrace";
import { ReferenceWebVisualizer } from "@/components/references/ReferenceWebVisualizer";

export default function HomePage() {
  const router = useRouter();
  const {
    runtime,
    pipelineSteps,
    isGenerating,
    setPipelineSteps,
    setIsGenerating,
    setConnectionDrawerOpen,
  } = useStudioStore();

  const [prompt, setPrompt] = useState("");
  const [projectName, setProjectName] = useState("");
  const [selectedVibes, setSelectedVibes] = useState<string[]>([
    "Architectural Editorial",
    "Tactile & Sensory",
  ]);
  const [targetStack, setTargetStack] = useState(STACK_OPTIONS[0]);
  const [complexity, setComplexity] = useState<
    "Focused MVP" | "Full Product" | "Interactive Editorial"
  >("Interactive Editorial");
  const [extractedPalette, setExtractedPalette] = useState<string[]>([]);
  const [activeReference, setActiveReference] = useState<WebsiteReference | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);

  const featuredReferences = useMemo(
    () =>
      ["ref-001", "ref-041", "ref-031", "ref-022", "ref-051", "ref-011"]
        .map((id) => getWebsiteReferenceById(id))
        .filter((r): r is WebsiteReference => Boolean(r)),
    []
  );

  const applyReferenceInspiration = (ref: WebsiteReference) => {
    setActiveReference(ref);
    setExtractedPalette([ref.palette[2], ref.palette[3], ref.palette[0], ref.palette[1]]);
    setSelectedVibes(ref.vibeTags.slice(0, 3));
    if (!prompt.trim()) {
      setPrompt(
        `Buatkan website dengan arah gaya ${ref.styleArchetype} terinspirasi dari ${ref.name} (${ref.category}) dengan ${ref.motionCraft.toLowerCase()}`
      );
    }
    setFormError(null);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const refId = params.get("ref");
    if (!refId) return;
    const found = getWebsiteReferenceById(refId);
    if (found) {
      applyReferenceInspiration(found);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [projects, setProjects] = useState<BlueprintProject[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [projectsError, setProjectsError] = useState<string | null>(null);
  const [libraryQuery, setLibraryQuery] = useState("");

  useEffect(() => {
    let active = true;
    setLoadingProjects(true);
    getAllProjects()
      .then((list) => {
        if (active) {
          setProjects(list);
          setProjectsError(null);
        }
      })
      .catch(() => {
        if (active) {
          setProjectsError("Gagal memuat pustaka lokal dari IndexedDB.");
        }
      })
      .finally(() => {
        if (active) setLoadingProjects(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredProjects = useMemo(() => {
    const q = libraryQuery.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.projectName.toLowerCase().includes(q) ||
        p.industry.toLowerCase().includes(q) ||
        p.userPrompt.toLowerCase().includes(q)
    );
  }, [projects, libraryQuery]);

  const toggleVibe = (vibe: string) => {
    setSelectedVibes((prev) =>
      prev.includes(vibe)
        ? prev.length > 1
          ? prev.filter((v) => v !== vibe)
          : prev
        : [...prev, vibe].slice(0, 3)
    );
  };

  const applyPreset = (presetId: string) => {
    const preset = IDEA_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setPrompt(preset.prompt);
    setSelectedVibes(preset.vibe);
    setTargetStack(preset.stack);
    setComplexity(preset.complexity);
    setFormError(null);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim().length < 12) {
      setFormError("Tuliskan minimal 1 kalimat ide website (minimal 12 karakter) atau pilih contoh cepat.");
      return;
    }
    setFormError(null);
    setFallbackNotice(null);
    setIsGenerating(true);

    try {
      const { project, usedFallbackNotice } = await runFourAgentPipeline(
        {
          prompt,
          projectName,
          vibe: selectedVibes,
          targetStack,
          complexity,
          extractedPalette,
        },
        runtime,
        (steps) => setPipelineSteps(steps)
      );
      if (usedFallbackNotice) setFallbackNotice(usedFallbackNotice);
      await saveProject(project);
      const updatedList = await getAllProjects();
      setProjects(updatedList);
      router.push(`/studio/${project.id}`);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Terjadi kesalahan saat menyusun blueprint."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDuplicate = async (project: BlueprintProject) => {
    await duplicateProject(project);
    setProjects(await getAllProjects());
  };

  const handleDelete = async (id: string) => {
    await deleteProject(id);
    setProjects(await getAllProjects());
  };

  return (
    <main className="mx-auto max-w-7xl space-y-14 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Asymmetric Editorial Drafting Hero */}
      <section className="grid items-start gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
        {/* Left: Idea Brief Composer */}
        <div className="space-y-6">
          <div className="space-y-3">
            <h1 className="font-display text-3xl font-bold leading-[1.1] tracking-[-0.03em] text-ink sm:text-5xl">
              Susun PRD, Sistem Desain, dan Flowchart Interaktif dari Satu Kalimat Ide
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
              SpecForge Studio membedah brief website Anda lewat 4 agen terstruktur, memeriksa rasio kontras WCAG 2.1 secara langsung, menyinkronkan kanvas diagram ke Mermaid, dan mengemas 9 berkas siap pakai dalam satu arsip ZIP.
            </p>
          </div>

          <form
            onSubmit={handleGenerate}
            noValidate
            className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6"
          >
            {/* Active Website Reference Banner (when selected from /references) */}
            {activeReference && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary bg-surface-subtle p-3.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Compass className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink">
                      Referensi Gaya Aktif: {activeReference.name} ({activeReference.styleArchetype})
                    </p>
                    <div className="mt-1 flex items-center gap-1.5">
                      {activeReference.palette.map((hex, i) => (
                        <span
                          key={i}
                          className="h-3.5 w-5 rounded-xs border border-border"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                      <span className="font-mono text-[11px] text-muted">
                        Palet &amp; vibe otomatis dikunci ke Art Director
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveReference(null);
                    setExtractedPalette([]);
                  }}
                  aria-label="Hapus referensi gaya aktif"
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-border bg-surface text-ink hover:border-danger hover:text-danger"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            {/* Quick Example Presets */}
            <div className="space-y-2">
              <span className="block font-mono text-[11px] font-semibold text-muted">
                CONTOH IDE CEPAT (1 KLIK)
              </span>
              <div className="flex flex-wrap gap-2">
                {IDEA_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.id)}
                    className="min-h-[40px] rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-primary hover:text-primary"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Main Prompt Textarea */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="idea-brief-input" className="text-sm font-semibold text-ink">
                  Deskripsikan Ide Website Anda
                </label>
                <span className="font-mono text-[11px] text-muted">
                  Output: 9 berkas (.zip)
                </span>
              </div>
              <textarea
                id="idea-brief-input"
                rows={4}
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="Contoh: Website interaktif untuk brand makanan artisan dengan eksplorasi menu, filter level pedas dan alergen, cerita bahan lokal, serta reservasi meja..."
                className="mt-2 w-full rounded-xl border border-border bg-background p-3.5 text-sm leading-relaxed text-ink placeholder:text-muted/80"
              />
              {formError && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-danger">
                  {formError}
                </p>
              )}
            </div>

            {/* Project Name + Stack + Complexity */}
            <div className="grid gap-3.5 sm:grid-cols-3">
              <div>
                <label htmlFor="project-name-input" className="block text-xs font-semibold text-ink">
                  Nama Proyek (Opsional)
                </label>
                <input
                  id="project-name-input"
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="Otomatis dari ide"
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-border bg-background px-3 text-sm text-ink"
                />
              </div>

              <div>
                <label htmlFor="target-stack-select" className="block text-xs font-semibold text-ink">
                  Target Tech Stack
                </label>
                <select
                  id="target-stack-select"
                  value={targetStack}
                  onChange={(e) => setTargetStack(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-border bg-background px-2.5 text-xs text-ink"
                >
                  {STACK_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="complexity-select" className="block text-xs font-semibold text-ink">
                  Kedalaman Spesifikasi
                </label>
                <select
                  id="complexity-select"
                  value={complexity}
                  onChange={(e) =>
                    setComplexity(
                      e.target.value as "Focused MVP" | "Full Product" | "Interactive Editorial"
                    )
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-border bg-background px-2.5 text-xs text-ink"
                >
                  {COMPLEXITY_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Visual Vibe Pills */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-ink">
                Arah Visual / Vibe (Pilih 1 sampai 3)
              </span>
              <div className="flex flex-wrap gap-2">
                {VIBE_OPTIONS.map((vibe) => {
                  const active = selectedVibes.includes(vibe);
                  return (
                    <button
                      key={vibe}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleVibe(vibe)}
                      className={`min-h-[40px] rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-muted hover:text-ink"
                      }`}
                    >
                      {vibe}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Submit Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <button
                type="button"
                onClick={() => setConnectionDrawerOpen(true)}
                className="min-h-[44px] text-left font-mono text-xs text-muted underline-offset-4 hover:text-primary hover:underline"
              >
                Mesin aktif:{" "}
                <strong className="text-ink">
                  {runtime.mode === "demo"
                    ? "Demo Mode Deterministik"
                    : runtime.mode === "local"
                      ? `Local AI (${runtime.localModel})`
                      : `BYOK (${runtime.byokProvider})`}
                </strong>
              </button>

              <button
                type="submit"
                disabled={isGenerating}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
              >
                <span>{isGenerating ? "Menjalankan 4-Agent Pipeline..." : "Generate Blueprint"}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right: Tactile 3D Paper-Unfold Specimen + Screenshot Color Extractor */}
        <div className="space-y-5">
          <ScrollUnfoldDossier />
          <MoodboardExtractor
            extractedPalette={extractedPalette}
            onPaletteChange={setExtractedPalette}
          />
        </div>
      </section>

      {/* Live 4-Agent Trace when active */}
      {(isGenerating || pipelineSteps.length > 0) && (
        <AgentPipelineTrace steps={pipelineSteps} fallbackNotice={fallbackNotice} />
      )}

      {/* Architectural 4-Stage Pipeline Explanation Strip (asymmetric horizontal ledger, not 3 identical cards) */}
      <section aria-labelledby="pipeline-heading" className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.6fr]">
          <div className="space-y-3">
            <p className="font-mono text-xs font-semibold text-secondary">
              ARSITEKTUR 4-AGENT ANTI-GENERIC
            </p>
            <h2 id="pipeline-heading" className="font-display text-2xl font-bold leading-snug text-ink">
              Empat tahap disiplin sebelum satu baris kode ditulis
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              Daripada menumpuk satu prompt panjang yang menghasilkan antarmuka seragam, setiap agen memeriksa peran spesifiknya lalu mengunci hasil akhir melalui audit kontras dan konsistensi rute.
            </p>
            <Link
              href="/showcase"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-border bg-background px-4 text-xs font-semibold text-ink hover:border-primary hover:text-primary"
            >
              <span>Buka Galeri Blueprint Siap Kloning</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <ol className="divide-y divide-border rounded-xl border border-border bg-background">
            {[
              {
                num: "01",
                icon: Layers,
                title: "Product & Domain Strategist",
                desc: "Memecah ide mentah menjadi fitur P0/P1/P2, kriteria penerimaan terukur, dan struktur data awal sesuai industri.",
              },
              {
                num: "02",
                icon: Palette,
                title: "Anti-Generic Art Director",
                desc: "Menolak palet ungu-biru default, mengunci 100% kode hex konkret, serta memadukan Google Fonts sesuai karakter merek.",
              },
              {
                num: "03",
                icon: GitBranch,
                title: "UX Architect & Flowchart Builder",
                desc: "Membangun graph node semantik (Entry, Page, Action, Conversion) dengan tata letak dagre yang tersinkron ke Mermaid.",
              },
              {
                num: "04",
                icon: CheckCircle2,
                title: "Quality & Contrast Auditor",
                desc: "Mengukur kontras WCAG 2.1 (>= 4.5:1), memverifikasi cakupan rute fitur P0, dan menyediakan tombol Auto-Fix satu klik.",
              },
            ].map((stage) => {
              const Icon = stage.icon;
              return (
                <li key={stage.num} className="flex items-start gap-4 p-4">
                  <span className="font-mono text-xs font-bold text-primary">{stage.num}</span>
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-ink" aria-hidden="true" strokeWidth={1.75} />
                  <div>
                    <h3 className="font-display text-sm font-bold text-ink">{stage.title}</h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted">{stage.desc}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Curated 100 Website References Spotlight */}
      <section aria-labelledby="references-spotlight-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold text-secondary">
              CURATED INSPIRATION ARCHIVE · {WEBSITE_REFERENCES.length} WEBSITES
            </p>
            <h2
              id="references-spotlight-heading"
              className="mt-1 font-display text-2xl font-bold text-ink"
            >
              100 Referensi Website Terbaik untuk Arah Gaya &amp; Motion
            </h2>
            <p className="mt-1 text-sm text-muted">
              Pilih referensi dari studio kelas dunia, kuliner artisan, hardware industri, hingga editorial interaktif untuk langsung mengisi palet dan arah visual Composer.
            </p>
          </div>
          <Link
            href="/references"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            <span>Buka Semua {WEBSITE_REFERENCES.length} Referensi</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {featuredReferences.map((ref) => (
            <article
              key={ref.id}
              className="flex flex-col justify-between rounded-xl border border-border bg-surface p-4"
            >
              <div className="space-y-3">
                <ReferenceWebVisualizer reference={ref} size="card" />
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-primary">
                      #{String(ref.index).padStart(3, "0")} · {ref.category}
                    </span>
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Kunjungi situs ${ref.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-surface-subtle hover:text-primary"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold text-ink">{ref.name}</h3>
                  <p className="font-mono text-[11px] text-secondary">{ref.styleArchetype}</p>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
                    {ref.motionCraft}
                  </p>
                  <div className="mt-3 flex items-center gap-1.5">
                    {ref.palette.map((hex, idx) => (
                      <span
                        key={idx}
                        title={hex}
                        className="h-4 w-6 rounded-xs border border-border"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                    <span className="ml-auto font-mono text-[10px] text-muted">
                      E{ref.energy}/M{ref.motionLevel}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 border-t border-border pt-3">
                <button
                  type="button"
                  onClick={() => {
                    applyReferenceInspiration(ref);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-semibold text-ink hover:border-primary hover:text-primary"
                >
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pakai Gaya di Composer</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Recent Local Blueprints Hub (IndexedDB Dexie) */}
      <section aria-labelledby="library-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="library-heading" className="font-display text-2xl font-bold text-ink">
              Pustaka Blueprint Lokal
            </h2>
            <p className="mt-1 text-sm text-muted">
              Tersimpan otomatis di IndexedDB browser Anda beserta riwayat revisi setiap proyek.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <label htmlFor="library-search" className="sr-only">
              Cari proyek blueprint lokal
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="library-search"
              type="search"
              value={libraryQuery}
              onChange={(e) => setLibraryQuery(e.target.value)}
              placeholder="Cari nama proyek atau industri..."
              className="min-h-[44px] w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-ink"
            />
          </div>
        </div>

        {loadingProjects ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className="h-52 rounded-xl border border-border bg-surface p-5"
              >
                <div className="h-4 w-28 rounded bg-surface-subtle" />
                <div className="mt-3 h-6 w-48 rounded bg-surface-subtle" />
                <div className="mt-4 h-12 w-full rounded bg-surface-subtle" />
              </div>
            ))}
          </div>
        ) : projectsError ? (
          <div
            role="alert"
            className="rounded-xl border border-danger bg-danger-bg p-5 text-sm text-danger"
          >
            {projectsError}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface p-10 text-center">
            <p className="font-display text-base font-bold text-ink">
              {libraryQuery
                ? `Tidak ada blueprint yang cocok dengan "${libraryQuery}".`
                : "Belum ada blueprint di pustaka lokal Anda."}
            </p>
            <p className="mt-1 text-xs text-muted">
              {libraryQuery
                ? "Ubah kata kunci pencarian atau tampilkan semua proyek yang tersedia."
                : "Mulai dengan menulis ide website pada formulir di atas atau kloning contoh dari halaman Showcase."}
            </p>
            {libraryQuery && (
              <button
                type="button"
                onClick={() => setLibraryQuery("")}
                className="mt-4 inline-flex min-h-[44px] items-center rounded-lg border border-border bg-background px-4 text-xs font-semibold text-ink hover:border-primary"
              >
                Reset Pencarian
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => {
              const report = auditBlueprint(project);
              const swatches = [
                project.designTokens.colors.background,
                project.designTokens.colors.primary,
                project.designTokens.colors.secondary,
                project.designTokens.colors.textPrimary,
              ];
              return (
                <TiltBlueprintCard key={project.id} cursorLabel="Open Studio">
                  <div className="flex h-full flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-surface-subtle px-2 py-0.5 font-mono text-[11px] font-medium text-muted">
                          {project.industry}
                        </span>
                        <span className="rounded-full bg-success-bg px-2.5 py-0.5 font-mono text-[11px] font-semibold text-success">
                          Skor {report.score.overall}/100
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-lg font-bold text-ink">
                        {project.projectName}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                        {project.userPrompt}
                      </p>

                      {/* Live palette strip */}
                      <div className="mt-4 flex items-center gap-1.5">
                        {swatches.map((hex, idx) => (
                          <span
                            key={`${project.id}-${idx}`}
                            title={hex}
                            className="h-5 w-7 rounded border border-border"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                        <span className="ml-2 font-mono text-[11px] text-muted">
                          {project.flowchart.nodes.length} node · v{project.currentVersion}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-border pt-3.5">
                      <Link
                        href={`/studio/${project.id}`}
                        className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                      >
                        <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Buka Studio</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleDuplicate(project)}
                        aria-label={`Duplikasi proyek ${project.projectName}`}
                        className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg border border-border bg-background text-ink hover:bg-surface-subtle"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(project.id)}
                        aria-label={`Hapus proyek ${project.projectName}`}
                        className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg border border-border bg-background text-danger hover:bg-danger-bg"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </TiltBlueprintCard>
              );
            })}
          </div>
        )}
      </section>

      {/* Compact Architectural Footer (2 purposeful zones, not a 4-column template) */}
      <footer className="flex flex-col justify-between gap-4 border-t border-border py-6 text-xs text-muted sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <FileArchive className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>
            <strong className="font-display text-ink">SpecForge Studio</strong> · Paket blueprint tersimpan lokal di perangkat Anda (IndexedDB &amp; localStorage).
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/references" className="min-h-[36px] inline-flex items-center hover:text-primary">
            100 Referensi Website
          </Link>
          <Link href="/showcase" className="min-h-[36px] inline-flex items-center hover:text-primary">
            Galeri Showcase
          </Link>
          <Link
            href="/studio/demo-dapur-bara-food"
            className="min-h-[36px] inline-flex items-center hover:text-primary"
          >
            Buka Demo Dapur Bara
          </Link>
        </div>
      </footer>
    </main>
  );
}
