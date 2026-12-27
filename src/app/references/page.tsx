"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { motion } from "framer-motion";
import {
  Bookmark,
  Check,
  Compass,
  ExternalLink,
  Eye,
  Monitor,
  Search,
  SlidersHorizontal,
  Smartphone,
  X,
} from "lucide-react";
import {
  REFERENCE_CATEGORIES,
  WEBSITE_REFERENCES,
  type ReferenceCategory,
  type WebsiteReference,
} from "@/data/websiteReferences";
import { evaluateContrast } from "@/lib/contrast";
import { MOTION_SPRINGS } from "@/lib/motion-tokens";
import { TiltBlueprintCard } from "@/components/motion/TiltBlueprintCard";
import { ReferenceWebVisualizer } from "@/components/references/ReferenceWebVisualizer";

const BOOKMARKS_KEY = "specforge_saved_refs_v1";
const PAGE_SIZE = 24;

const DIAL_LABELS: Record<1 | 2 | 3, string> = {
  1: "Calm",
  2: "Balanced",
  3: "Expressive",
};

export default function ReferencesPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"Semua" | ReferenceCategory>("Semua");
  const [motionFilter, setMotionFilter] = useState<0 | 1 | 2 | 3>(0);
  const [energyFilter, setEnergyFilter] = useState<0 | 1 | 2 | 3>(0);
  const [onlySaved, setOnlySaved] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [page, setPage] = useState(1);

  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [inspectedRef, setInspectedRef] = useState<WebsiteReference | null>(null);
  const [modalDevice, setModalDevice] = useState<"desktop" | "mobile">("desktop");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BOOKMARKS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedIds(parsed);
      }
    } catch {
      // Ignore storage read failures
    }
  }, []);

  const toggleSave = (id: string) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage write failures
      }
      return next;
    });
  };

  const handleCopyHex = async (key: string, hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      // Clipboard fallback
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1300);
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return WEBSITE_REFERENCES.filter((ref) => {
      if (selectedCategory !== "Semua" && ref.category !== selectedCategory) return false;
      if (motionFilter !== 0 && ref.motionLevel !== motionFilter) return false;
      if (energyFilter !== 0 && ref.energy !== energyFilter) return false;
      if (onlySaved && !savedIds.includes(ref.id)) return false;
      if (!q) return true;
      return (
        ref.name.toLowerCase().includes(q) ||
        ref.styleArchetype.toLowerCase().includes(q) ||
        ref.category.toLowerCase().includes(q) ||
        ref.typography.toLowerCase().includes(q) ||
        ref.motionCraft.toLowerCase().includes(q) ||
        ref.bestFor.toLowerCase().includes(q) ||
        ref.url.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory, motionFilter, energyFilter, onlySaved, savedIds]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleItems = showAll
    ? filtered
    : filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const resetAllFilters = () => {
    setSearchQuery("");
    setSelectedCategory("Semua");
    setMotionFilter(0);
    setEnergyFilter(0);
    setOnlySaved(false);
    setPage(1);
  };

  const applyToComposer = (ref: WebsiteReference) => {
    router.push(`/?ref=${encodeURIComponent(ref.id)}`);
  };

  const inspectedContrast = inspectedRef
    ? evaluateContrast(inspectedRef.palette[2], inspectedRef.palette[0])
    : null;

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Editorial Header */}
      <section className="grid gap-6 border-b border-border pb-7 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
        <div className="space-y-2.5">
          <p className="font-mono text-xs font-semibold text-secondary">
            CURATED DESIGN &amp; MOTION INDEX · {WEBSITE_REFERENCES.length} WEBSITES
          </p>
          <h1 className="font-display text-3xl font-bold leading-[1.12] tracking-[-0.03em] text-ink sm:text-4xl">
            100 Referensi Website Pilihan lintas Gaya, Tipografi, dan Motion
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted">
            Kumpulan 100 situs nyata berstandar desain tinggi lintas 10 kategori. Salin palet warnanya, pelajari pendekatan animasi dan tipografinya, atau kirim langsung sebagai arah visual ke Idea Composer.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
          <div className="relative flex-1">
            <label htmlFor="references-search" className="sr-only">
              Cari di antara 100 referensi website
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="references-search"
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama situs, gaya, WebGL, serif, kuliner..."
              className="min-h-[44px] w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-ink"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-muted">
            <span>
              Menampilkan <strong className="text-ink">{visibleItems.length}</strong> dari{" "}
              <strong className="text-ink">{filtered.length}</strong> cocok ({WEBSITE_REFERENCES.length} total)
            </span>
            <button
              type="button"
              onClick={() => {
                setOnlySaved((v) => !v);
                setPage(1);
              }}
              aria-pressed={onlySaved}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                onlySaved
                  ? "border-secondary bg-secondary text-secondary-foreground"
                  : "border-border bg-surface text-ink hover:border-secondary"
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tersimpan ({savedIds.length})</span>
            </button>
          </div>
        </div>
      </section>

      {/* Category Filter Strip */}
      <section aria-label="Filter kategori dan intensitas" className="space-y-4">
        <div
          role="tablist"
          aria-label="Filter kategori referensi website"
          className="flex flex-wrap gap-1.5"
        >
          {(["Semua", ...REFERENCE_CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            const count =
              cat === "Semua"
                ? WEBSITE_REFERENCES.length
                : WEBSITE_REFERENCES.filter((r) => r.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedCategory(cat);
                  setPage(1);
                }}
                className={`relative min-h-[40px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-primary text-primary-foreground"
                    : "border-border bg-surface text-muted hover:text-ink"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="references-cat-pill"
                    transition={MOTION_SPRINGS.tabIndicator}
                    className="absolute inset-0 rounded-lg bg-primary"
                  />
                )}
                <span className="relative z-10">
                  {cat} ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Dial & Display Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3.5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
              <SlidersHorizontal className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>Dial Filter:</span>
            </div>

            <div className="flex items-center gap-1.5">
              <label htmlFor="motion-filter" className="text-xs text-muted">
                Motion
              </label>
              <select
                id="motion-filter"
                value={motionFilter}
                onChange={(e) => {
                  setMotionFilter(Number(e.target.value) as 0 | 1 | 2 | 3);
                  setPage(1);
                }}
                className="min-h-[38px] rounded-lg border border-border bg-background px-2.5 text-xs text-ink"
              >
                <option value={0}>Semua Level</option>
                <option value={1}>1: Calm (Hover &amp; Minimal)</option>
                <option value={2}>2: Balanced (Scroll &amp; Transitions)</option>
                <option value={3}>3: Expressive (WebGL / Choreography)</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <label htmlFor="energy-filter" className="text-xs text-muted">
                Energy
              </label>
              <select
                id="energy-filter"
                value={energyFilter}
                onChange={(e) => {
                  setEnergyFilter(Number(e.target.value) as 0 | 1 | 2 | 3);
                  setPage(1);
                }}
                className="min-h-[38px] rounded-lg border border-border bg-background px-2.5 text-xs text-ink"
              >
                <option value={0}>Semua Level</option>
                <option value={1}>1: Quiet Editorial</option>
                <option value={2}>2: Balanced Studio</option>
                <option value={3}>3: Bold &amp; Expressive</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(searchQuery || selectedCategory !== "Semua" || motionFilter !== 0 || energyFilter !== 0 || onlySaved) && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="min-h-[38px] rounded-lg border border-border bg-background px-3 text-xs font-medium text-ink hover:border-primary"
              >
                Reset Filter
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              aria-pressed={showAll}
              className={`min-h-[38px] rounded-lg border px-3 font-mono text-xs font-semibold transition-colors ${
                showAll
                  ? "border-primary bg-surface-subtle text-primary"
                  : "border-border bg-background text-ink hover:border-primary"
              }`}
            >
              {showAll ? "Mode Halaman (24)" : `Tampilkan Semua (${filtered.length})`}
            </button>
          </div>
        </div>
      </section>

      {/* 100 References Grid or Honest Empty State */}
      {visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <p className="font-display text-base font-bold text-ink">
            Tidak ada referensi website yang sesuai dengan filter saat ini.
          </p>
          <p className="mt-1 text-xs text-muted">
            {onlySaved && savedIds.length === 0
              ? "Anda belum menyimpan referensi apa pun. Klik ikon bookmark pada kartu untuk membuat koleksi pribadi."
              : "Ubah kata kunci pencarian atau reset filter untuk melihat seluruh 100 referensi."}
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-lg bg-primary px-5 text-xs font-semibold text-primary-foreground"
          >
            Tampilkan Seluruh 100 Referensi
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((ref) => {
            const isSaved = savedIds.includes(ref.id);
            return (
              <TiltBlueprintCard key={ref.id} cursorLabel="Inspect DNA">
                <article className="flex h-full flex-col justify-between p-4 sm:p-5">
                  <div className="space-y-3.5">
                    {/* Live Architectural Miniature Website Preview */}
                    <ReferenceWebVisualizer reference={ref} size="card" />

                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-surface-subtle px-2 py-0.5 font-mono text-[11px] font-bold text-primary">
                          #{String(ref.index).padStart(3, "0")}
                        </span>
                        <span className="rounded bg-background px-2 py-0.5 font-mono text-[10px] text-muted">
                          {ref.category}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSave(ref.id)}
                        aria-pressed={isSaved}
                        aria-label={isSaved ? `Hapus ${ref.name} dari simpanan` : `Simpan ${ref.name}`}
                        className={`inline-flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center rounded-lg border transition-colors ${
                          isSaved
                            ? "border-secondary bg-secondary text-secondary-foreground"
                            : "border-border bg-background text-muted hover:text-ink"
                        }`}
                      >
                        <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-display text-lg font-bold text-ink">{ref.name}</h2>
                        <a
                          href={ref.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Kunjungi situs resmi ${ref.name}`}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-subtle hover:text-primary"
                        >
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </a>
                      </div>
                      <p className="font-mono text-[11px] font-medium text-secondary">
                        {ref.styleArchetype}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted">
                        {ref.motionCraft}
                      </p>
                    </div>

                    {/* Interactive Copyable 4-Color Palette Strip */}
                    <div className="space-y-1.5">
                      <div className="grid grid-cols-4 gap-1.5">
                        {ref.palette.map((hex, i) => {
                          const key = `${ref.id}-${i}`;
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => void handleCopyHex(key, hex)}
                              title={`Salin ${hex}`}
                              aria-label={`Salin warna ${hex} dari ${ref.name}`}
                              className="group flex flex-col items-start gap-1 rounded-md border border-border bg-background p-1 text-left transition-colors hover:border-primary"
                            >
                              <span
                                className="h-6 w-full rounded-sm border border-border/60"
                                style={{ backgroundColor: hex }}
                              />
                              <span className="flex w-full items-center justify-between font-mono text-[9px] text-muted">
                                <span>{hex}</span>
                                {copiedKey === key && (
                                  <Check className="h-2.5 w-2.5 text-success" aria-hidden="true" />
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      <div className="flex items-center justify-between font-mono text-[10px] text-muted">
                        <span className="truncate">{ref.typography}</span>
                        <span className="shrink-0">
                          E{ref.energy}/M{ref.motionLevel}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="mt-4 flex items-center gap-2 border-t border-border pt-3.5">
                    <button
                      type="button"
                      onClick={() => applyToComposer(ref)}
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                    >
                      <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pakai Gaya</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setInspectedRef(ref)}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-semibold text-ink hover:border-primary hover:text-primary"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Style DNA</span>
                    </button>
                  </div>
                </article>
              </TiltBlueprintCard>
            );
          })}
        </div>
      )}

      {/* Pagination Bar (when not in Show All mode) */}
      {!showAll && totalPages > 1 && (
        <nav
          aria-label="Navigasi halaman referensi"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3"
        >
          <p className="font-mono text-xs text-muted">
            Halaman <strong className="text-ink">{safePage}</strong> dari{" "}
            <strong className="text-ink">{totalPages}</strong>
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-[40px] rounded-lg border border-border bg-background px-3 text-xs font-semibold text-ink hover:border-primary disabled:opacity-45"
            >
              Sebelumnya
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
              <button
                key={pNum}
                type="button"
                aria-current={pNum === safePage ? "page" : undefined}
                onClick={() => setPage(pNum)}
                className={`min-h-[40px] min-w-[40px] rounded-lg border font-mono text-xs font-semibold ${
                  pNum === safePage
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-ink hover:border-primary"
                }`}
              >
                {pNum}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="min-h-[40px] rounded-lg border border-border bg-background px-3 text-xs font-semibold text-ink hover:border-primary disabled:opacity-45"
            >
              Berikutnya
            </button>
          </div>
        </nav>
      )}

      {/* Style DNA Inspector Modal (Escape-closable) */}
      <Dialog.Root
        open={Boolean(inspectedRef)}
        onOpenChange={(open) => {
          if (!open) setInspectedRef(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px]" />
          <Dialog.Content
            aria-describedby="ref-dna-desc"
            className="fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-border bg-surface p-5 shadow-2xl focus:outline-none sm:p-6"
          >
            {inspectedRef && inspectedContrast && (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3 border-b border-border pb-3.5">
                  <div>
                    <p className="font-mono text-xs font-semibold text-primary">
                      REF #{String(inspectedRef.index).padStart(3, "0")} · {inspectedRef.category}
                    </p>
                    <Dialog.Title className="mt-1 font-display text-2xl font-bold text-ink">
                      {inspectedRef.name}
                    </Dialog.Title>
                    <Dialog.Description id="ref-dna-desc" className="text-xs font-medium text-secondary">
                      {inspectedRef.styleArchetype}
                    </Dialog.Description>
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Tutup inspektor Style DNA"
                      className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-border text-ink hover:bg-surface-subtle"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>

                {/* Interactive Miniature Website Visualizer with Desktop/Mobile Toggle */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-muted">
                      VISUALISASI STRUKTUR WEB ({modalDevice === "desktop" ? "DESKTOP 1440PX" : "MOBILE 375PX"})
                    </span>
                    <div className="inline-flex rounded-lg border border-border bg-background p-0.5">
                      <button
                        type="button"
                        onClick={() => setModalDevice("desktop")}
                        aria-pressed={modalDevice === "desktop"}
                        className={`inline-flex min-h-[34px] items-center gap-1 rounded-md px-2.5 text-xs font-semibold ${
                          modalDevice === "desktop"
                            ? "bg-primary text-primary-foreground"
                            : "text-muted hover:text-ink"
                        }`}
                      >
                        <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Desktop</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setModalDevice("mobile")}
                        aria-pressed={modalDevice === "mobile"}
                        className={`inline-flex min-h-[34px] items-center gap-1 rounded-md px-2.5 text-xs font-semibold ${
                          modalDevice === "mobile"
                            ? "bg-primary text-primary-foreground"
                            : "text-muted hover:text-ink"
                        }`}
                      >
                        <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Mobile</span>
                      </button>
                    </div>
                  </div>
                  <div className="rounded-xl border border-border bg-surface-subtle/60 p-3">
                    <ReferenceWebVisualizer
                      reference={inspectedRef}
                      size="modal"
                      device={modalDevice}
                    />
                  </div>
                </div>

                {/* Live Palette + WCAG check */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink">Signature Color DNA</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                        inspectedContrast.passAA
                          ? "bg-success-bg text-success"
                          : "bg-warning-bg text-warning"
                      }`}
                    >
                      Primary/Bg {inspectedContrast.ratioLabel} ({inspectedContrast.grade})
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {inspectedRef.palette.map((hex, i) => (
                      <div key={i} className="rounded-lg border border-border bg-background p-2">
                        <div
                          className="h-12 w-full rounded border border-border/60"
                          style={{ backgroundColor: hex }}
                        />
                        <p className="mt-1.5 font-mono text-xs font-semibold text-ink">{hex}</p>
                        <p className="font-mono text-[10px] text-muted">
                          {i === 0 ? "Base" : i === 1 ? "Surface" : i === 2 ? "Primary" : "Accent"}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-border bg-background p-3.5">
                    <p className="font-mono text-[10px] font-semibold text-muted">TIPOGRAFI</p>
                    <p className="mt-1 text-xs font-semibold text-ink">{inspectedRef.typography}</p>
                  </div>
                  <div className="rounded-xl border border-border bg-background p-3.5">
                    <p className="font-mono text-[10px] font-semibold text-muted">DIAL KARAKTER</p>
                    <p className="mt-1 font-mono text-xs font-semibold text-ink">
                      Energy {inspectedRef.energy}/3 ({DIAL_LABELS[inspectedRef.energy]}) · Motion{" "}
                      {inspectedRef.motionLevel}/3 ({DIAL_LABELS[inspectedRef.motionLevel]})
                    </p>
                  </div>
                </div>

                <div className="space-y-2 rounded-xl border border-border bg-background p-4 text-xs">
                  <p className="font-semibold text-ink">Kenapa gaya dan motion-nya menonjol:</p>
                  <p className="leading-relaxed text-muted">{inspectedRef.motionCraft}</p>
                  <p className="pt-1 text-ink">
                    <span className="font-semibold">Cocok dipelajari untuk:</span> {inspectedRef.bestFor}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
                  <a
                    href={inspectedRef.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-border bg-background px-4 text-xs font-semibold text-ink hover:border-primary hover:text-primary"
                  >
                    <span>Kunjungi Website Asli</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => applyToComposer(inspectedRef)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                  >
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Gunakan Gaya di Idea Composer</span>
                  </button>
                </div>
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Bottom link back to Composer */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted">
        <span>
          Seluruh 100 referensi adalah situs nyata yang dipilih karena kekuatan sistem grid, tipografi, warna, dan kualitas interaksinya.
        </span>
        <Link href="/" className="font-semibold text-primary hover:underline">
          Kembali ke Idea Composer
        </Link>
      </footer>
    </main>
  );
}
