"use client";

import { useEffect, useState } from "react";
import { Check, Copy, RefreshCw, ShieldAlert, ShieldCheck } from "lucide-react";
import type { BlueprintProject, DesignTokens } from "@/lib/agent/schema";
import { autoFixDesignTokens } from "@/lib/auditor";
import { evaluateContrast, normalizeHex } from "@/lib/contrast";
import { buildCssVariablesBlock } from "@/lib/designDocSync";
import { loadGoogleFont } from "@/lib/fontLoader";
import { GOOGLE_FONT_CHOICES } from "@/data/presets";

interface DesignPlaygroundTabProps {
  project: BlueprintProject;
  splitView: boolean;
  onUpdateTokens: (nextTokens: DesignTokens, note?: string) => void;
}

const COLOR_FIELDS: {
  key: keyof DesignTokens["colors"];
  label: string;
  cssVar: string;
  pairWith?: keyof DesignTokens["colors"];
  minRatio?: number;
}[] = [
  { key: "background", label: "Background", cssVar: "--background" },
  { key: "surface", label: "Surface Card", cssVar: "--surface" },
  { key: "primary", label: "Primary Accent", cssVar: "--primary", pairWith: "primaryForeground", minRatio: 4.5 },
  { key: "primaryForeground", label: "Primary Foreground", cssVar: "--primary-foreground", pairWith: "primary", minRatio: 4.5 },
  { key: "secondary", label: "Secondary Accent", cssVar: "--secondary", pairWith: "surface", minRatio: 3.0 },
  { key: "border", label: "Hairline Border", cssVar: "--border" },
  { key: "textPrimary", label: "Primary Text", cssVar: "--text-primary", pairWith: "background", minRatio: 4.5 },
  { key: "textMuted", label: "Muted Text", cssVar: "--text-muted", pairWith: "background", minRatio: 4.5 },
];

export function DesignPlaygroundTab({
  project,
  splitView,
  onUpdateTokens,
}: DesignPlaygroundTabProps) {
  const tokens = project.designTokens;
  const [copiedCss, setCopiedCss] = useState(false);
  const [demoQuery, setDemoQuery] = useState("");
  const [demoSubmitMsg, setDemoSubmitMsg] = useState<string | null>(null);

  useEffect(() => {
    loadGoogleFont(tokens.fonts.display);
    loadGoogleFont(tokens.fonts.body);
    loadGoogleFont(tokens.fonts.mono);
  }, [tokens.fonts.display, tokens.fonts.body, tokens.fonts.mono]);

  const primaryCheck = evaluateContrast(tokens.colors.primaryForeground, tokens.colors.primary);
  const textCheck = evaluateContrast(tokens.colors.textPrimary, tokens.colors.background);
  const mutedCheck = evaluateContrast(tokens.colors.textMuted, tokens.colors.background);
  const secondaryCheck = evaluateContrast(tokens.colors.secondary, tokens.colors.surface);

  const hasContrastFailure =
    !primaryCheck.passAA || !textCheck.passAA || !mutedCheck.passAA || !secondaryCheck.passLargeAA;

  const updateColor = (key: keyof DesignTokens["colors"], value: string) => {
    const clean = value.startsWith("#") ? value : `#${value}`;
    if (!/^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/.test(clean)) return;
    onUpdateTokens({
      ...tokens,
      colors: {
        ...tokens.colors,
        [key]: normalizeHex(clean),
      },
    });
  };

  const handleAutoFix = () => {
    const fixed = autoFixDesignTokens(tokens);
    onUpdateTokens(fixed, "Auto-Fix WCAG 2.1 AA Contrast");
  };

  const cssBlock = buildCssVariablesBlock(tokens);

  const handleCopyCss = async () => {
    try {
      await navigator.clipboard.writeText(cssBlock);
    } catch {
      // Clipboard fallback
    }
    setCopiedCss(true);
    setTimeout(() => setCopiedCss(false), 1600);
  };

  const handleMiniDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoQuery.trim()) {
      setDemoSubmitMsg("Isi kata kunci terlebih dahulu untuk melihat respons UI.");
      return;
    }
    setDemoSubmitMsg(`Pratinjau menerima input "${demoQuery.trim()}" dengan token aktif.`);
  };

  return (
    <div className={splitView ? "grid gap-5 xl:grid-cols-2" : "space-y-5"}>
      {/* Left / Main Controls */}
      <div className="space-y-5">
        {/* Live Contrast Status Bar */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${
            hasContrastFailure
              ? "border-danger bg-danger-bg text-danger"
              : "border-success bg-success-bg text-success"
          }`}
        >
          <div className="flex items-start gap-2.5">
            {hasContrastFailure ? (
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            ) : (
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            )}
            <div>
              <p className="text-sm font-bold">
                {hasContrastFailure
                  ? "Terdeteksi pasangan warna di bawah ambang WCAG AA (4.5:1)"
                  : "Seluruh pasangan kontras utama lolos WCAG 2.1 AA"}
              </p>
              <p className="mt-0.5 font-mono text-xs opacity-90">
                Primary Btn {primaryCheck.ratioLabel} · Body {textCheck.ratioLabel} · Muted {mutedCheck.ratioLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAutoFix}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-secondary px-4 py-2 text-xs font-semibold text-secondary-foreground transition-colors hover:bg-secondary-hover"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Auto-Fix Contrast</span>
          </button>
        </div>

        {/* Color Swatch Grid */}
        <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-ink">
              Token Warna & Live WCAG Checker
            </h2>
            <span className="font-mono text-xs text-muted">Sync otomatis ke design.md</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {COLOR_FIELDS.map((field) => {
              const hex = tokens.colors[field.key];
              const ratioObj = field.pairWith
                ? evaluateContrast(hex, tokens.colors[field.pairWith])
                : null;
              const passes = ratioObj
                ? ratioObj.ratio >= (field.minRatio ?? 4.5)
                : true;

              return (
                <div
                  key={field.key}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-3"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <label className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-border">
                      <span className="sr-only">Pilih warna {field.label}</span>
                      <input
                        type="color"
                        value={hex}
                        onChange={(e) => updateColor(field.key, e.target.value)}
                        className="absolute inset-0 h-12 w-12 -translate-x-1 -translate-y-1 cursor-pointer border-0 bg-transparent p-0"
                      />
                    </label>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-ink">{field.label}</p>
                      <p className="font-mono text-[11px] text-muted">{field.cssVar}</p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    <input
                      type="text"
                      aria-label={`Kode hex ${field.label}`}
                      defaultValue={hex}
                      key={`${field.key}-${hex}`}
                      onBlur={(e) => updateColor(field.key, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          updateColor(field.key, (e.target as HTMLInputElement).value);
                        }
                      }}
                      className="w-24 rounded-md border border-border bg-surface px-2 py-1 text-right font-mono text-xs font-medium text-ink"
                    />
                    {ratioObj && (
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          passes
                            ? "bg-success-bg text-success"
                            : "bg-danger-bg text-danger"
                        }`}
                      >
                        {passes ? `${ratioObj.grade} ${ratioObj.ratioLabel}` : `Fail ${ratioObj.ratioLabel}`}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Typography & Radius Controls */}
        <section className="grid gap-4 rounded-xl border border-border bg-surface p-4 sm:grid-cols-2 sm:p-5">
          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold text-ink">
              Google Fonts Live Pairing
            </h3>
            {(["display", "body", "mono"] as const).map((role) => (
              <div key={role}>
                <label
                  htmlFor={`font-select-${role}`}
                  className="block text-xs font-medium text-muted"
                >
                  {role === "display"
                    ? "Display / Heading Font"
                    : role === "body"
                      ? "Body / Interface Font"
                      : "Monospace / Code Font"}
                </label>
                <select
                  id={`font-select-${role}`}
                  value={tokens.fonts[role]}
                  onChange={(e) =>
                    onUpdateTokens({
                      ...tokens,
                      fonts: { ...tokens.fonts, [role]: e.target.value },
                    })
                  }
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-border bg-background px-3 text-sm text-ink"
                >
                  {GOOGLE_FONT_CHOICES[role].map((fontName) => (
                    <option key={fontName} value={fontName}>
                      {fontName}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold text-ink">
              Skala Border Radius
            </h3>
            {(
              [
                { key: "sm", label: "Tombol & Input (--radius-sm)", max: 20 },
                { key: "md", label: "Kartu & Panel (--radius-md)", max: 24 },
                { key: "lg", label: "Modal & Kontainer (--radius-lg)", max: 32 },
              ] as const
            ).map((r) => (
              <div key={r.key}>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor={`radius-${r.key}`} className="font-medium text-muted">
                    {r.label}
                  </label>
                  <span className="font-mono font-semibold text-ink">
                    {tokens.radius[r.key]}px
                  </span>
                </div>
                <input
                  id={`radius-${r.key}`}
                  type="range"
                  min={0}
                  max={r.max}
                  step={2}
                  value={tokens.radius[r.key]}
                  onChange={(e) =>
                    onUpdateTokens({
                      ...tokens,
                      radius: { ...tokens.radius, [r.key]: Number(e.target.value) },
                    })
                  }
                  className="mt-1.5 w-full accent-[var(--primary)]"
                />
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Right / Live Interactive Mini UI Kit Preview + Synced CSS */}
      <div className="space-y-5">
        <section className="overflow-hidden rounded-xl border border-border bg-surface">
          <div className="flex items-center justify-between border-b border-border bg-surface-subtle px-4 py-2.5">
            <span className="font-mono text-xs font-semibold text-ink">
              Live Mini UI Kit Preview ({project.projectName})
            </span>
            <span className="font-mono text-[11px] text-muted">
              {tokens.fonts.display} + {tokens.fonts.body}
            </span>
          </div>

          {/* Sandbox preview uses the user's dynamic generated tokens */}
          <div
            className="space-y-5 p-5 sm:p-6"
            style={{
              backgroundColor: tokens.colors.background,
              color: tokens.colors.textPrimary,
              fontFamily: `"${tokens.fonts.body}", sans-serif`,
            }}
          >
            <div
              className="border p-5"
              style={{
                backgroundColor: tokens.colors.surface,
                borderColor: tokens.colors.border,
                borderRadius: `${tokens.radius.lg}px`,
              }}
            >
              <span
                className="inline-block px-2.5 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: tokens.colors.background,
                  color: tokens.colors.secondary,
                  border: `1px solid ${tokens.colors.border}`,
                  borderRadius: `${tokens.radius.sm}px`,
                  fontFamily: `"${tokens.fonts.mono}", monospace`,
                }}
              >
                {project.industry}
              </span>
              <h3
                className="mt-3 text-2xl font-bold leading-tight"
                style={{ fontFamily: `"${tokens.fonts.display}", serif` }}
              >
                {project.projectName}
              </h3>
              <p
                className="mt-2 text-sm leading-relaxed"
                style={{ color: tokens.colors.textMuted }}
              >
                {project.userPrompt}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setDemoSubmitMsg(
                      `Aksi utama (${tokens.colors.primary}) merespons dengan rasio ${primaryCheck.ratioLabel}.`
                    )
                  }
                  className="min-h-[44px] px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: tokens.colors.primary,
                    color: tokens.colors.primaryForeground,
                    borderRadius: `${tokens.radius.sm}px`,
                  }}
                >
                  Aksi Utama Produk
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDemoSubmitMsg(`Aksi sekunder menggunakan token border ${tokens.colors.border}.`)
                  }
                  className="min-h-[44px] border px-4 py-2 text-sm font-semibold"
                  style={{
                    backgroundColor: tokens.colors.surface,
                    color: tokens.colors.textPrimary,
                    borderColor: tokens.colors.border,
                    borderRadius: `${tokens.radius.sm}px`,
                  }}
                >
                  Lihat Spesifikasi
                </button>
              </div>
            </div>

            {/* Interactive Mini Form Card */}
            <form
              onSubmit={handleMiniDemoSubmit}
              className="border p-4"
              style={{
                backgroundColor: tokens.colors.surface,
                borderColor: tokens.colors.border,
                borderRadius: `${tokens.radius.md}px`,
              }}
            >
              <label
                htmlFor="mini-ui-input"
                className="block text-xs font-semibold"
                style={{ color: tokens.colors.textPrimary }}
              >
                Uji Komponen Input & Kontras Teks
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  id="mini-ui-input"
                  type="text"
                  value={demoQuery}
                  onChange={(e) => setDemoQuery(e.target.value)}
                  placeholder="Ketik kata kunci pratinjau..."
                  className="min-h-[44px] flex-1 border px-3 text-sm"
                  style={{
                    backgroundColor: tokens.colors.background,
                    borderColor: tokens.colors.border,
                    color: tokens.colors.textPrimary,
                    borderRadius: `${tokens.radius.sm}px`,
                  }}
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-4 text-xs font-semibold"
                  style={{
                    backgroundColor: tokens.colors.secondary,
                    color: "#FFFFFF",
                    borderRadius: `${tokens.radius.sm}px`,
                  }}
                >
                  Uji Komponen
                </button>
              </div>
              {demoSubmitMsg && (
                <p
                  className="mt-2 text-xs"
                  style={{
                    color: tokens.colors.textMuted,
                    fontFamily: `"${tokens.fonts.mono}", monospace`,
                  }}
                >
                  {demoSubmitMsg}
                </p>
              )}
            </form>
          </div>
        </section>

        {/* Live Synced CSS Variables & design.md */}
        <section className="rounded-xl border border-border bg-surface">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <span className="font-mono text-xs font-semibold text-ink">
              design.md · CSS Variables (Live Synced)
            </span>
            <button
              type="button"
              onClick={handleCopyCss}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-border bg-surface-subtle px-3 text-xs font-medium text-ink hover:border-primary"
            >
              {copiedCss ? (
                <>
                  <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                  <span>CSS Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Salin CSS</span>
                </>
              )}
            </button>
          </div>
          <pre className="max-h-72 overflow-x-auto p-4 font-mono text-xs leading-relaxed text-ink">
            <code>{cssBlock}</code>
          </pre>
        </section>
      </div>
    </div>
  );
}
