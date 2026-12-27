"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Copy, ExternalLink, Search } from "lucide-react";
import { DEMO_BLUEPRINTS } from "@/data/demoBlueprints";
import { auditBlueprint } from "@/lib/auditor";
import { duplicateProject } from "@/lib/db";
import { MOTION_SPRINGS } from "@/lib/motion-tokens";
import { TiltBlueprintCard } from "@/components/motion/TiltBlueprintCard";

export default function ShowcasePage() {
  const router = useRouter();
  const [selectedIndustry, setSelectedIndustry] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [cloningId, setCloningId] = useState<string | null>(null);

  const industries = useMemo(
    () => ["Semua", ...Array.from(new Set(DEMO_BLUEPRINTS.map((b) => b.industry)))],
    []
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DEMO_BLUEPRINTS.filter((bp) => {
      const matchIndustry =
        selectedIndustry === "Semua" || bp.industry === selectedIndustry;
      const matchQuery =
        !q ||
        bp.projectName.toLowerCase().includes(q) ||
        bp.userPrompt.toLowerCase().includes(q) ||
        bp.industry.toLowerCase().includes(q);
      return matchIndustry && matchQuery;
    });
  }, [selectedIndustry, searchQuery]);

  const handleClone = async (id: string) => {
    const target = DEMO_BLUEPRINTS.find((b) => b.id === id);
    if (!target) return;
    setCloningId(id);
    try {
      const cloned = await duplicateProject(target);
      router.push(`/studio/${cloned.id}`);
    } finally {
      setCloningId(null);
    }
  };

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <section className="flex flex-col justify-between gap-6 border-b border-border pb-7 lg:flex-row lg:items-end">
        <div className="max-w-2xl space-y-2.5">
          <p className="font-mono text-xs font-semibold text-secondary">
            CURATED BLUEPRINT TEMPLATES
          </p>
          <h1 className="font-display text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
            Galeri Blueprint Siap Kloning lintas Industri
          </h1>
          <p className="text-sm leading-relaxed text-muted">
            Setiap template memuat PRD terstruktur, palet warna konkret lolos WCAG AA, pasangan Google Fonts, dan flowchart interaktif. Kloning ke ruang kerja lokal Anda lalu ubah sesuai kebutuhan proyek.
          </p>
        </div>

        <div className="relative w-full lg:w-72">
          <label htmlFor="showcase-search" className="sr-only">
            Cari template blueprint
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            id="showcase-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari template atau stack..."
            className="min-h-[44px] w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-ink"
          />
        </div>
      </section>

      {/* Animated Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter kategori industri blueprint"
        className="flex flex-wrap gap-2"
      >
        {industries.map((ind) => {
          const active = selectedIndustry === ind;
          return (
            <button
              key={ind}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedIndustry(ind)}
              className={`relative min-h-[42px] rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                active
                  ? "border-primary text-primary-foreground"
                  : "border-border bg-surface text-muted hover:text-ink"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="showcase-filter-pill"
                  transition={MOTION_SPRINGS.tabIndicator}
                  className="absolute inset-0 rounded-lg bg-primary"
                />
              )}
              <span className="relative z-10">{ind}</span>
            </button>
          );
        })}
      </div>

      {/* Template Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <p className="font-display text-base font-bold text-ink">
            Tidak ada template blueprint yang cocok.
          </p>
          <p className="mt-1 text-xs text-muted">
            Coba kata kunci lain atau kembalikan filter ke semua industri.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedIndustry("Semua");
              setSearchQuery("");
            }}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-lg border border-border bg-background px-4 text-xs font-semibold text-ink hover:border-primary"
          >
            Tampilkan Semua Template
          </button>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {filtered.map((bp, idx) => {
            const report = auditBlueprint(bp);
            const palette = [
              bp.designTokens.colors.background,
              bp.designTokens.colors.surface,
              bp.designTokens.colors.primary,
              bp.designTokens.colors.secondary,
              bp.designTokens.colors.textPrimary,
            ];
            return (
              <TiltBlueprintCard
                key={bp.id}
                cursorLabel="Clone Blueprint"
                className={idx === 0 && filtered.length > 2 ? "lg:col-span-2" : ""}
              >
                <div className="grid gap-5 p-6 md:grid-cols-[1.2fr_0.8fr]">
                  <div className="flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-surface-subtle px-2.5 py-0.5 font-mono text-[11px] font-medium text-muted">
                          {bp.industry}
                        </span>
                        <span className="rounded-full bg-success-bg px-2.5 py-0.5 font-mono text-[11px] font-semibold text-success">
                          Audit {report.score.overall}/100 · WCAG {report.score.contrastCompliance}%
                        </span>
                      </div>

                      <h2 className="mt-3 font-display text-2xl font-bold text-ink">
                        {bp.projectName}
                      </h2>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">
                        {bp.userPrompt}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {bp.designTokens.vibe.map((v) => (
                          <span
                            key={v}
                            className="rounded border border-border bg-background px-2 py-0.5 text-[11px] text-ink"
                          >
                            {v}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-2">
                      <button
                        type="button"
                        disabled={cloningId === bp.id}
                        onClick={() => void handleClone(bp.id)}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-60"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {cloningId === bp.id ? "Mengkloning..." : "Clone & Customize"}
                        </span>
                      </button>
                      <Link
                        href={`/studio/${bp.id}`}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-border bg-background px-4 text-xs font-semibold text-ink hover:border-primary hover:text-primary"
                      >
                        <span>Pratinjau Studio</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>

                  {/* Mini Visual Palette + Route Topology Preview */}
                  <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-background p-4">
                    <div>
                      <p className="font-mono text-[10px] font-semibold text-muted">
                        PALET &amp; TIPOGRAFI
                      </p>
                      <div className="mt-2 grid grid-cols-5 gap-1.5">
                        {palette.map((hex, i) => (
                          <div key={i} className="space-y-1">
                            <div
                              className="h-9 w-full rounded-md border border-border"
                              style={{ backgroundColor: hex }}
                            />
                            <p className="truncate font-mono text-[9px] text-muted">{hex}</p>
                          </div>
                        ))}
                      </div>
                      <p className="mt-2 font-mono text-[11px] text-ink">
                        {bp.designTokens.fonts.display} · {bp.designTokens.fonts.body}
                      </p>
                    </div>

                    <div className="border-t border-border pt-3">
                      <p className="font-mono text-[10px] font-semibold text-muted">
                        MINI TOPOLOGI FLOWCHART ({bp.flowchart.nodes.length} NODE)
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {bp.flowchart.nodes.map((node) => (
                          <span
                            key={node.id}
                            className="rounded-md border border-border bg-surface px-2 py-1 font-mono text-[11px] text-ink"
                          >
                            {node.route}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </TiltBlueprintCard>
            );
          })}
        </div>
      )}
    </main>
  );
}
