"use client";

import type { WebsiteReference } from "@/data/websiteReferences";
import { pickReadableForeground } from "@/lib/contrast";

interface ReferenceWebVisualizerProps {
  reference: WebsiteReference;
  size?: "card" | "modal";
  device?: "desktop" | "mobile";
}

function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function ReferenceWebVisualizer({
  reference,
  size = "card",
  device = "desktop",
}: ReferenceWebVisualizerProps) {
  const [bg, surface, primary, accent] = reference.palette;
  const onBg = pickReadableForeground(bg);
  const onSurface = pickReadableForeground(surface);
  const onPrimary = pickReadableForeground(primary);
  const onAccent = pickReadableForeground(accent);
  const domain = getDomain(reference.url);

  const isCompact = size === "card";
  const isMobile = device === "mobile";
  const heightClass = isCompact ? "h-40" : isMobile ? "h-80 w-[236px] mx-auto" : "h-64";

  return (
    <div
      className={`group/viz relative overflow-hidden rounded-lg border border-border transition-transform duration-300 ease-out ${heightClass}`}
      style={{ backgroundColor: bg, color: onBg }}
    >
      {/* Minimal Browser Chrome Bar */}
      <div
        className="flex h-6 items-center justify-between border-b px-2.5"
        style={{
          backgroundColor: surface,
          borderColor: `${onBg}1F`,
          color: onSurface,
        }}
      >
        <div className="flex items-center gap-1" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full opacity-45" style={{ backgroundColor: onSurface }} />
          <span className="h-1.5 w-1.5 rounded-full opacity-30" style={{ backgroundColor: onSurface }} />
          <span className="h-1.5 w-1.5 rounded-full opacity-20" style={{ backgroundColor: onSurface }} />
        </div>
        <span className="max-w-[140px] truncate font-mono text-[9px] opacity-75">
          {domain}
        </span>
        <span
          className="rounded px-1 font-mono text-[8px] font-semibold"
          style={{ backgroundColor: `${accent}24`, color: onSurface }}
        >
          {isMobile ? "375px" : "1440px"}
        </span>
      </div>

      {/* Category-Specific Authentic Miniature Website Layout */}
      <div className="relative h-[calc(100%-24px)] w-full overflow-hidden p-3 transition-transform duration-300 ease-out group-hover/viz:scale-[1.015]">
        {reference.category === "Creative Studios & Agencies" && (
          <div className={`grid h-full gap-2.5 ${isMobile ? "grid-cols-1" : "grid-cols-[1.25fr_0.75fr]"}`}>
            <div className="flex flex-col justify-between">
              <div className="flex items-center justify-between font-mono text-[8px] opacity-70">
                <span>{reference.name.toUpperCase()}</span>
                <span>01 / WORK</span>
              </div>
              <div>
                <p className="font-display text-sm font-bold leading-[1.05] tracking-tight sm:text-base">
                  {reference.name}
                </p>
                <p className="mt-1 line-clamp-1 text-[9px] opacity-75">
                  {reference.styleArchetype}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className="rounded px-2 py-0.5 font-mono text-[8px] font-semibold"
                  style={{ backgroundColor: primary, color: onPrimary }}
                >
                  Selected Cases
                </span>
                <span
                  className="rounded border px-1.5 py-0.5 font-mono text-[8px]"
                  style={{ borderColor: `${onBg}35` }}
                >
                  Index
                </span>
              </div>
            </div>
            {!isMobile && (
              <div
                className="relative flex flex-col justify-between overflow-hidden rounded-md p-2"
                style={{ backgroundColor: accent, color: onAccent }}
              >
                <span className="font-mono text-[8px] opacity-85">REEL · 26</span>
                <svg viewBox="0 0 80 48" className="h-11 w-full opacity-90" aria-hidden="true">
                  <rect x="4" y="6" width="32" height="36" rx="3" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  <circle cx="56" cy="24" r="16" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.5" />
                  <line x1="20" y1="24" x2="56" y2="24" stroke="currentColor" strokeWidth="1.2" />
                </svg>
                <span className="font-mono text-[8px] font-semibold">CASE 04</span>
              </div>
            )}
          </div>
        )}

        {reference.category === "Interactive Motion & WebGL" && (
          <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-md border p-2.5" style={{ borderColor: `${onBg}22` }}>
            {/* Crisp SVG perspective wireframe & orbital mesh */}
            <svg
              viewBox="0 0 260 120"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <ellipse cx="185" cy="58" rx="58" ry="24" fill="none" stroke={accent} strokeWidth="1.4" transform="rotate(-14 185 58)" />
              <ellipse cx="185" cy="58" rx="38" ry="42" fill="none" stroke={primary} strokeWidth="1.2" transform="rotate(24 185 58)" />
              <circle cx="185" cy="58" r="16" fill={accent} fillOpacity="0.24" stroke={accent} strokeWidth="1.4" />
              <line x1="0" y1="98" x2="260" y2="98" stroke={onBg} strokeOpacity="0.2" strokeWidth="1" />
              <line x1="40" y1="98" x2="10" y2="120" stroke={onBg} strokeOpacity="0.2" strokeWidth="1" />
              <line x1="130" y1="98" x2="130" y2="120" stroke={onBg} strokeOpacity="0.2" strokeWidth="1" />
              <line x1="220" y1="98" x2="250" y2="120" stroke={onBg} strokeOpacity="0.2" strokeWidth="1" />
            </svg>
            <div className="relative z-10 flex items-center justify-between font-mono text-[8px] opacity-80">
              <span>STAGE · WEBGL</span>
              <span>60 FPS · X:0.42</span>
            </div>
            <div className="relative z-10 max-w-[68%]">
              <p className="font-display text-sm font-bold leading-tight">{reference.name}</p>
              <p className="mt-0.5 text-[9px] opacity-80">{reference.styleArchetype}</p>
            </div>
            <div className="relative z-10 flex items-center gap-1.5">
              <span
                className="rounded-full px-2 py-0.5 font-mono text-[8px] font-semibold"
                style={{ backgroundColor: accent, color: onAccent }}
              >
                Explore 3D
              </span>
              <span className="font-mono text-[8px] opacity-70">Drag Scene</span>
            </div>
          </div>
        )}

        {reference.category === "Developer Tools & SaaS" && (
          <div className="flex h-full flex-col justify-between gap-2">
            <div className="flex items-center justify-between border-b pb-1.5" style={{ borderColor: `${onBg}20` }}>
              <span className="font-display text-xs font-bold">{reference.name}</span>
              <div className="flex items-center gap-1.5">
                <span className="rounded border px-1.5 py-0.5 font-mono text-[8px] opacity-75" style={{ borderColor: `${onBg}25` }}>
                  Docs
                </span>
                <span
                  className="rounded px-2 py-0.5 font-mono text-[8px] font-semibold"
                  style={{ backgroundColor: accent, color: onAccent }}
                >
                  Deploy
                </span>
              </div>
            </div>
            <div className={`grid flex-1 gap-2 ${isMobile ? "grid-cols-1" : "grid-cols-[0.85fr_1.15fr]"}`}>
              <div className="flex flex-col justify-center">
                <p className="font-display text-xs font-bold leading-tight">
                  {reference.styleArchetype}
                </p>
                <p className="mt-1 font-mono text-[8px] opacity-70">GET /v1/status 200 OK</p>
              </div>
              <div
                className="flex flex-col justify-between rounded-md border p-2"
                style={{ backgroundColor: surface, borderColor: `${onBg}20`, color: onSurface }}
              >
                <div className="flex items-center justify-between font-mono text-[8px]">
                  <span className="font-semibold">p95 latency</span>
                  <span style={{ color: accent }}>24 ms</span>
                </div>
                <svg viewBox="0 0 120 34" className="h-8 w-full" aria-hidden="true">
                  <polyline
                    fill="none"
                    stroke={accent}
                    strokeWidth="2"
                    strokeLinejoin="round"
                    points="2,28 20,24 38,26 56,14 74,18 92,9 118,12"
                  />
                </svg>
                <div className="flex items-center justify-between font-mono text-[7px] opacity-65">
                  <span>edge-iad1</span>
                  <span>edge-sin1</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {reference.category === "Food, Beverage & Hospitality" && (
          <div className={`grid h-full gap-2.5 ${isMobile ? "grid-cols-1" : "grid-cols-[1.15fr_0.85fr]"}`}>
            <div className="flex flex-col justify-between">
              <div className="flex items-center gap-2 font-mono text-[8px] opacity-70">
                <span>MENU</span>
                <span>STORY</span>
                <span>RESERVE</span>
              </div>
              <div>
                <p className="font-serif text-base font-bold leading-tight tracking-tight">
                  {reference.name}
                </p>
                <p className="mt-0.5 text-[9px] opacity-80">{reference.styleArchetype}</p>
              </div>
              <span
                className="w-fit rounded px-2 py-0.5 text-[8px] font-semibold"
                style={{ backgroundColor: primary, color: onPrimary }}
              >
                Book a Table
              </span>
            </div>
            {!isMobile && (
              <div
                className="flex flex-col items-center justify-center rounded-md border p-2"
                style={{ backgroundColor: surface, borderColor: `${onBg}20`, color: onSurface }}
              >
                <div
                  className="flex h-16 w-16 items-center justify-center rounded-full border-2"
                  style={{ borderColor: primary, backgroundColor: `${accent}25` }}
                >
                  <div
                    className="h-9 w-9 rounded-full"
                    style={{ backgroundColor: primary, opacity: 0.85 }}
                  />
                </div>
                <span className="mt-1.5 font-mono text-[8px] opacity-75">SEASONAL MENU</span>
              </div>
            )}
          </div>
        )}

        {reference.category === "Hardware & Industrial Design" && (
          <div className="flex h-full flex-col justify-between">
            <div className="flex items-center justify-between border-b pb-1 font-mono text-[8px]" style={{ borderColor: `${onBg}24` }}>
              <span className="font-bold">{reference.name.toUpperCase()}</span>
              <span className="flex items-center gap-1">
                <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accent }} />
                SPEC SHEET
              </span>
            </div>
            <div className="grid flex-1 grid-cols-[1fr_auto] items-center gap-3 py-1">
              {/* Orthographic hardware chassis diagram */}
              <div
                className="flex h-full items-center justify-center rounded border px-3 py-2"
                style={{ backgroundColor: surface, borderColor: `${onBg}24`, color: onSurface }}
              >
                <svg viewBox="0 0 140 54" className="h-12 w-full" aria-hidden="true">
                  <rect x="4" y="5" width="132" height="44" rx="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <circle cx="30" cy="27" r="11" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  <circle cx="30" cy="27" r="4" fill={accent} />
                  <circle cx="62" cy="27" r="11" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  <rect x="84" y="15" width="42" height="10" rx="2" fill={primary} fillOpacity="0.18" stroke="currentColor" strokeWidth="1.2" />
                  <line x1="84" y1="34" x2="126" y2="34" stroke="currentColor" strokeWidth="1.4" />
                  <line x1="84" y1="40" x2="112" y2="40" stroke={accent} strokeWidth="1.8" />
                </svg>
              </div>
              <div className="flex flex-col gap-1 font-mono text-[8px]">
                <span className="font-bold">AL-6061</span>
                <span className="opacity-70">240g</span>
                <span
                  className="rounded px-1.5 py-0.5 font-semibold"
                  style={{ backgroundColor: accent, color: onAccent }}
                >
                  ORDER
                </span>
              </div>
            </div>
          </div>
        )}

        {reference.category === "Editorial & Digital Publishing" && (
          <div className="flex h-full flex-col justify-between">
            <div className="border-b-2 pb-1 text-center" style={{ borderColor: primary }}>
              <p className="font-serif text-sm font-bold tracking-wide">{reference.name}</p>
            </div>
            <div className={`grid flex-1 gap-2.5 pt-2 ${isMobile ? "grid-cols-1" : "grid-cols-[1.35fr_0.65fr]"}`}>
              <div className="flex flex-col justify-between border-r pr-2.5" style={{ borderColor: `${onBg}20` }}>
                <span className="font-mono text-[8px] font-semibold" style={{ color: accent }}>
                  FEATURE ISSUE
                </span>
                <p className="font-serif text-xs font-bold leading-snug">
                  {reference.styleArchetype}
                </p>
                <p className="line-clamp-2 text-[8px] leading-relaxed opacity-75">
                  {reference.bestFor}
                </p>
              </div>
              {!isMobile && (
                <div className="flex flex-col justify-between text-[8px]">
                  <div className="border-b pb-1" style={{ borderColor: `${onBg}20` }}>
                    <p className="font-mono opacity-65">01</p>
                    <p className="font-semibold">Typography</p>
                  </div>
                  <div className="border-b pb-1" style={{ borderColor: `${onBg}20` }}>
                    <p className="font-mono opacity-65">02</p>
                    <p className="font-semibold">Data Essay</p>
                  </div>
                  <div>
                    <p className="font-mono opacity-65">03</p>
                    <p className="font-semibold">Archive</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {reference.category === "Architecture & Spatial Design" && (
          <div className={`grid h-full gap-2.5 ${isMobile ? "grid-cols-1" : "grid-cols-[0.9fr_1.1fr]"}`}>
            <div className="flex flex-col justify-between">
              <span className="font-mono text-[8px] opacity-65">INDEX · 55.6°N</span>
              <div>
                <p className="font-display text-sm font-bold leading-tight">{reference.name}</p>
                <p className="mt-0.5 text-[8px] opacity-75">{reference.styleArchetype}</p>
              </div>
              <span className="font-mono text-[8px] underline underline-offset-2">
                Projects / Plans
              </span>
            </div>
            {!isMobile && (
              <div
                className="relative flex items-center justify-center rounded border p-2"
                style={{ backgroundColor: surface, borderColor: `${onBg}22`, color: onSurface }}
              >
                {/* Architectural floorplan / elevation lines */}
                <svg viewBox="0 0 120 74" className="h-full w-full" aria-hidden="true">
                  <rect x="8" y="10" width="66" height="54" fill="none" stroke="currentColor" strokeWidth="1.3" />
                  <rect x="74" y="24" width="38" height="40" fill={accent} fillOpacity="0.16" stroke={accent} strokeWidth="1.3" />
                  <line x1="8" y1="36" x2="74" y2="36" stroke="currentColor" strokeDasharray="3 2" strokeWidth="1" />
                  <path d="M40 64 A16 16 0 0 1 56 48" fill="none" stroke="currentColor" strokeWidth="1" />
                </svg>
              </div>
            )}
          </div>
        )}

        {reference.category === "Fashion, Culture & Film" && (
          <div className="flex h-full flex-col justify-between">
            <div className="flex items-center justify-between font-mono text-[8px] opacity-75">
              <span>COLLECTION</span>
              <span>{reference.name.toUpperCase()}</span>
              <span>ARCHIVE</span>
            </div>
            <div className="grid flex-1 grid-cols-3 gap-1.5 py-1.5">
              <div
                className="flex flex-col justify-end rounded-sm p-1.5"
                style={{ backgroundColor: primary, color: onPrimary }}
              >
                <span className="font-mono text-[7px]">01</span>
              </div>
              <div
                className="flex flex-col items-center justify-center rounded-sm border p-1.5 text-center"
                style={{ backgroundColor: surface, borderColor: `${onBg}25`, color: onSurface }}
              >
                <span className="font-serif text-[10px] font-bold leading-tight">{reference.name}</span>
              </div>
              <div
                className="flex flex-col justify-end rounded-sm p-1.5"
                style={{ backgroundColor: accent, color: onAccent }}
              >
                <span className="font-mono text-[7px]">03</span>
              </div>
            </div>
            <div className="flex items-center justify-between font-mono text-[8px] opacity-75">
              <span>{reference.styleArchetype}</span>
              <span>2.39:1</span>
            </div>
          </div>
        )}

        {reference.category === "Productivity & Design Tools" && (
          <div className="grid h-full grid-cols-[54px_1fr] gap-2">
            {/* Compact app rail */}
            <div
              className="flex flex-col justify-between rounded-md border p-1.5"
              style={{ backgroundColor: surface, borderColor: `${onBg}20`, color: onSurface }}
            >
              <span className="truncate font-display text-[9px] font-bold">{reference.name.slice(0, 6)}</span>
              <div className="space-y-1 font-mono text-[7px] opacity-75">
                <div className="rounded px-1 py-0.5" style={{ backgroundColor: `${accent}22` }}>Canvas</div>
                <div className="px-1">Docs</div>
                <div className="px-1">Inbox</div>
              </div>
            </div>
            {/* Interactive workspace frame with selection box */}
            <div
              className="relative flex flex-col justify-between rounded-md border p-2.5"
              style={{ backgroundColor: surface, borderColor: `${onBg}20`, color: onSurface }}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-xs font-bold">{reference.name}</span>
                <span
                  className="rounded-full px-1.5 py-0.5 font-mono text-[7px] font-semibold"
                  style={{ backgroundColor: accent, color: onAccent }}
                >
                  Live Canvas
                </span>
              </div>
              <div
                className="relative rounded border border-dashed px-2 py-1.5"
                style={{ borderColor: accent }}
              >
                <p className="text-[9px] font-semibold">{reference.styleArchetype}</p>
                <span
                  className="absolute -bottom-2 right-2 rounded px-1 py-0.2 font-mono text-[7px] font-bold"
                  style={{ backgroundColor: primary, color: onPrimary }}
                >
                  Cursor
                </span>
              </div>
            </div>
          </div>
        )}

        {reference.category === "Design Galleries & Portfolios" && (
          <div className="flex h-full flex-col justify-between gap-1.5">
            <div className="flex items-center justify-between">
              <span className="font-display text-xs font-bold">{reference.name}</span>
              <div className="flex gap-1 font-mono text-[7px]">
                <span className="rounded px-1.5 py-0.5" style={{ backgroundColor: primary, color: onPrimary }}>
                  All
                </span>
                <span className="rounded border px-1.5 py-0.5 opacity-75" style={{ borderColor: `${onBg}28` }}>
                  Motion
                </span>
              </div>
            </div>
            <div className="grid flex-1 grid-cols-3 gap-1.5">
              <div
                className="col-span-2 flex flex-col justify-between rounded border p-2"
                style={{ backgroundColor: surface, borderColor: `${onBg}22`, color: onSurface }}
              >
                <span className="font-mono text-[7px] opacity-70">FEATURED SITE</span>
                <span className="font-display text-[10px] font-bold leading-tight">
                  {reference.styleArchetype}
                </span>
              </div>
              <div className="grid grid-rows-2 gap-1.5">
                <div className="rounded" style={{ backgroundColor: primary }} />
                <div className="rounded" style={{ backgroundColor: accent }} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
