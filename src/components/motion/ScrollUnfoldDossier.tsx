"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ChevronDown, ChevronUp, FileCode2, GitBranch, Layers, Palette } from "lucide-react";
import { MOTION_DURATIONS, MOTION_EASINGS } from "@/lib/motion-tokens";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type DossierTab = "prd" | "design" | "sitemap" | "prompts";

const SPECIMEN_TABS: { id: DossierTab; label: string; file: string; icon: typeof Layers }[] = [
  { id: "prd", label: "PRD", file: "PRD.md", icon: Layers },
  { id: "design", label: "Tokens", file: "design.md", icon: Palette },
  { id: "sitemap", label: "Flowchart", file: "sitemap.md", icon: GitBranch },
  { id: "prompts", label: "Prompts", file: "prompts.md", icon: FileCode2 },
];

export function ScrollUnfoldDossier() {
  const scopeRef = useRef<HTMLDivElement>(null);
  const foldPanelRef = useRef<HTMLDivElement>(null);
  const creaseShadowRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<DossierTab>("design");
  const [manualOpen, setManualOpen] = useState(true);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: "(min-width: 768px)",
          isMobile: "(max-width: 767px)",
          allowMotion: "(prefers-reduced-motion: no-preference)",
        },
        (context) => {
          const { isDesktop, allowMotion } = context.conditions || {};
          if (!allowMotion || !foldPanelRef.current || !creaseShadowRef.current) return;

          const startAngle = isDesktop ? 42 : 20;
          gsap.fromTo(
            foldPanelRef.current,
            { rotateX: startAngle, transformOrigin: "top center" },
            {
              rotateX: 0,
              ease: MOTION_EASINGS.gsapEditorialOut,
              duration: MOTION_DURATIONS.fold,
              scrollTrigger: {
                trigger: scopeRef.current,
                start: "top 88%",
                end: "top 32%",
                scrub: 0.6,
              },
            }
          );

          // Dynamic crease shadow darkens when folded and fades completely flat at 0deg
          gsap.fromTo(
            creaseShadowRef.current,
            { opacity: isDesktop ? 0.58 : 0.34 },
            {
              opacity: 0,
              ease: MOTION_EASINGS.gsapLinear,
              scrollTrigger: {
                trigger: scopeRef.current,
                start: "top 88%",
                end: "top 32%",
                scrub: 0.6,
              },
            }
          );
        }
      );

      return () => mm.revert();
    },
    { scope: scopeRef }
  );

  const toggleManualFold = () => {
    const next = !manualOpen;
    setManualOpen(next);
    if (!foldPanelRef.current || !creaseShadowRef.current) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      gsap.set(foldPanelRef.current, { rotateX: next ? 0 : 32 });
      gsap.set(creaseShadowRef.current, { opacity: next ? 0 : 0.45 });
      return;
    }
    gsap.to(foldPanelRef.current, {
      rotateX: next ? 0 : 38,
      duration: MOTION_DURATIONS.fold * 0.65,
      ease: MOTION_EASINGS.gsapEditorialOut,
    });
    gsap.to(creaseShadowRef.current, {
      opacity: next ? 0 : 0.52,
      duration: MOTION_DURATIONS.fold * 0.65,
      ease: MOTION_EASINGS.gsapEditorialOut,
    });
  };

  return (
    <div
      ref={scopeRef}
      data-cursor="Unfold"
      className="relative"
      style={{ perspective: "1300px" }}
    >
      {/* Top static drafting sheet header */}
      <div className="rounded-t-2xl border border-border bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3.5">
          <div>
            <p className="font-mono text-[11px] font-medium text-primary">
              SPECIMEN OUTPUT · 9 FILES IN 1 ZIP
            </p>
            <h2 className="mt-0.5 font-display text-lg font-bold tracking-tight text-ink">
              Dapur Bara Artisan Blueprint
            </h2>
          </div>
          <button
            type="button"
            onClick={toggleManualFold}
            aria-expanded={manualOpen}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-border bg-surface-subtle px-3 py-2 font-mono text-xs font-medium text-ink transition-colors hover:border-primary hover:text-primary"
          >
            {manualOpen ? (
              <>
                Lipat Lembar <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              </>
            ) : (
              <>
                Buka Lipatan <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </>
            )}
          </button>
        </div>

        {/* File selector strip */}
        <div
          role="tablist"
          aria-label="Pratinjau isi paket blueprint"
          className="mt-3.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4"
        >
          {SPECIMEN_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted hover:text-ink"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" strokeWidth={1.75} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom 3D folded architectural blueprint sheet with dynamic crease shadow */}
      <div
        ref={foldPanelRef}
        className="relative overflow-hidden rounded-b-2xl border-x border-b border-border bg-surface p-5"
        style={{
          transformStyle: "preserve-3d",
          backfaceVisibility: "hidden",
          transformOrigin: "top center",
          willChange: "transform",
        }}
      >
        {/* Dynamic crease shadow gradient at fold hinge */}
        <div
          ref={creaseShadowRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-16"
          style={{
            background:
              "linear-gradient(to bottom, rgba(20, 20, 19, 0.42), rgba(20, 20, 19, 0.08) 55%, transparent)",
            opacity: 0,
          }}
        />

        {activeTab === "design" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-medium text-muted">design.md · Live Tokens</span>
              <span className="rounded-full bg-success-bg px-2.5 py-0.5 font-mono text-[11px] font-medium text-success">
                WCAG AA Verified
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { label: "Paper", hex: "#FCF8F2", fg: "#1F1A17" },
                { label: "Ember", hex: "#B43E1B", fg: "#FFFFFF" },
                { label: "Herb", hex: "#2F5233", fg: "#FFFFFF" },
                { label: "Charcoal", hex: "#1F1A17", fg: "#FFFFFF" },
              ].map((sw) => (
                <div
                  key={sw.label}
                  className="rounded-lg border border-border p-2.5"
                  style={{ backgroundColor: sw.hex, color: sw.fg }}
                >
                  <p className="font-mono text-[11px] font-semibold">{sw.hex}</p>
                  <p className="mt-0.5 text-[11px] opacity-90">{sw.label}</p>
                </div>
              ))}
            </div>
            <div className="rounded-lg border border-border bg-surface-subtle p-3 font-mono text-xs text-ink">
              <p>Display: Fraunces (700) · Body: Plus Jakarta Sans</p>
              <p className="mt-1 text-muted">Contrast #FFFFFF on #B43E1B = 6.24:1 (PASS AA)</p>
            </div>
          </div>
        )}

        {activeTab === "prd" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-medium text-muted">PRD.md · Scope Prioritas</span>
              <span className="font-mono text-[11px] text-primary">4 Fitur P0 · 1 P1</span>
            </div>
            <ul className="space-y-2 text-sm text-ink">
              <li className="flex items-start justify-between gap-2 rounded-lg border border-border bg-background p-2.5">
                <div>
                  <p className="font-semibold">Interactive Menu Explorer</p>
                  <p className="text-xs text-muted">Filter kategori, kepedasan, dan alergen real-time.</p>
                </div>
                <span className="rounded bg-primary px-1.5 py-0.5 font-mono text-[11px] text-primary-foreground">
                  P0
                </span>
              </li>
              <li className="flex items-start justify-between gap-2 rounded-lg border border-border bg-background p-2.5">
                <div>
                  <p className="font-semibold">Table Reservation & Pre-Order</p>
                  <p className="text-xs text-muted">Pemilih zona meja + pra-pesan menu dengan validasi Zod.</p>
                </div>
                <span className="rounded bg-primary px-1.5 py-0.5 font-mono text-[11px] text-primary-foreground">
                  P0
                </span>
              </li>
            </ul>
          </div>
        )}

        {activeTab === "sitemap" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-medium text-muted">sitemap.md · Mermaid Sync</span>
              <span className="font-mono text-[11px] text-secondary">4 Nodes · 4 Edges</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { kind: "ENTRY", route: "/", title: "Sensory Hero", bg: "var(--node-entry-bg)", bd: "var(--node-entry-border)", tx: "var(--node-entry-text)" },
                { kind: "PAGE", route: "/menu", title: "Menu Explorer", bg: "var(--node-page-bg)", bd: "var(--node-page-border)", tx: "var(--node-page-text)" },
                { kind: "ACTION", route: "/reserve", title: "Seat Booking", bg: "var(--node-action-bg)", bd: "var(--node-action-border)", tx: "var(--node-action-text)" },
                { kind: "CONVERSION", route: "/success", title: "QR Dining Pass", bg: "var(--node-conversion-bg)", bd: "var(--node-conversion-border)", tx: "var(--node-conversion-text)" },
              ].map((n) => (
                <div
                  key={n.route}
                  className="rounded-lg border p-2.5"
                  style={{ backgroundColor: n.bg, borderColor: n.bd, color: n.tx }}
                >
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span>{n.kind}</span>
                    <span>{n.route}</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold">{n.title}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "prompts" && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-medium text-muted">prompts.md · Outside-In Stages</span>
              <span className="font-mono text-[11px] text-primary">Ready for AI IDE</span>
            </div>
            <ol className="space-y-1.5 text-xs text-ink">
              <li className="rounded-md border border-border bg-background px-3 py-2">
                <span className="font-mono font-semibold text-primary">01</span> Setup Next.js + CSS Tokens & Google Fonts
              </li>
              <li className="rounded-md border border-border bg-background px-3 py-2">
                <span className="font-mono font-semibold text-primary">02</span> Rute Halaman + Struktur Data Awal Realistis
              </li>
              <li className="rounded-md border border-border bg-background px-3 py-2">
                <span className="font-mono font-semibold text-primary">03</span> Interaktivitas Penuh, Validasi & State
              </li>
              <li className="rounded-md border border-border bg-background px-3 py-2">
                <span className="font-mono font-semibold text-primary">04</span> Audit Viewport 375px-1440px & Kontras AA
              </li>
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
