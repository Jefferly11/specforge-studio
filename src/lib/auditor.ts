import type { BlueprintProject, DesignTokens, QualityScore } from "@/lib/agent/schema";
import { autoFixContrastColor, evaluateContrast, pickReadableForeground } from "@/lib/contrast";

export interface AuditCheckItem {
  id: string;
  category: "prd" | "contrast" | "flowchart" | "anti-generic";
  label: string;
  status: "pass" | "warn" | "fail";
  detail: string;
  autoFixable: boolean;
}

export interface BlueprintAuditReport {
  score: QualityScore;
  checks: AuditCheckItem[];
}

const GENERIC_AI_HEX_BANLIST = [
  "#6366F1", // indigo-500 default
  "#8B5CF6", // violet-500 default
  "#A855F7", // purple-500 default
  "#7C3AED", // violet-600 default
  "#EC4899", // neon pink gradient partner
];

export function auditBlueprint(project: BlueprintProject): BlueprintAuditReport {
  const checks: AuditCheckItem[] = [];
  const { colors, fonts } = project.designTokens;

  // 1. Contrast checks (WCAG 2.1 AA)
  const textOnBg = evaluateContrast(colors.textPrimary, colors.background);
  const mutedOnBg = evaluateContrast(colors.textMuted, colors.background);
  const primaryBtn = evaluateContrast(colors.primaryForeground, colors.primary);
  const primaryOnBg = evaluateContrast(colors.primary, colors.background);
  const secondaryOnSurface = evaluateContrast(colors.secondary, colors.surface);

  const contrastPairs = [
    { id: "wcag-text-bg", label: "Teks Utama di atas Latar", res: textOnBg, min: 4.5 },
    { id: "wcag-muted-bg", label: "Teks Sekunder di atas Latar", res: mutedOnBg, min: 4.5 },
    { id: "wcag-primary-btn", label: "Label Tombol di atas Primary", res: primaryBtn, min: 4.5 },
    { id: "wcag-primary-bg", label: "Aksen Primary di atas Latar", res: primaryOnBg, min: 3.0 },
    { id: "wcag-secondary-surface", label: "Aksen Secondary di atas Surface", res: secondaryOnSurface, min: 3.0 },
  ];

  let contrastPassed = 0;
  for (const pair of contrastPairs) {
    const passes = pair.res.ratio >= pair.min;
    if (passes) contrastPassed += 1;
    checks.push({
      id: pair.id,
      category: "contrast",
      label: pair.label,
      status: passes ? "pass" : "fail",
      detail: `${pair.res.ratioLabel} (${passes ? pair.res.grade : `Wajib >= ${pair.min}:1`})`,
      autoFixable: !passes,
    });
  }
  const contrastCompliance = Math.round((contrastPassed / contrastPairs.length) * 100);

  // 2. PRD Specificity
  const p0Features = project.features.filter((f) => f.priority === "P0");
  const hasRichPrd = project.documents.prdMd.length >= 600;
  const hasAcceptanceCriteria = project.features.every((f) => f.acceptanceCriteria.trim().length > 15);
  const hasSampleData = Object.keys(project.sampleData || {}).length > 0;
  const noPlaceholders = !/\[TBD\]|\[TODO\]|Lorem ipsum/i.test(project.documents.prdMd);

  let prdScore = 0;
  if (p0Features.length >= 3) prdScore += 30;
  else if (p0Features.length >= 1) prdScore += 18;
  if (hasRichPrd) prdScore += 25;
  if (hasAcceptanceCriteria) prdScore += 20;
  if (hasSampleData) prdScore += 15;
  if (noPlaceholders) prdScore += 10;

  checks.push({
    id: "prd-p0-count",
    category: "prd",
    label: "Kelengkapan Fitur Prioritas P0",
    status: p0Features.length >= 3 ? "pass" : p0Features.length >= 1 ? "warn" : "fail",
    detail: `${p0Features.length} fitur P0 dengan kriteria penerimaan terukur`,
    autoFixable: false,
  });

  checks.push({
    id: "prd-no-placeholder",
    category: "prd",
    label: "Bebas Placeholder Kosong",
    status: noPlaceholders ? "pass" : "warn",
    detail: noPlaceholders ? "Seluruh spesifikasi konkret tanpa TBD/Lorem" : "Ditemukan placeholder teks di PRD.md",
    autoFixable: false,
  });

  // 3. Flowchart Completeness
  const nodes = project.flowchart.nodes;
  const edges = project.flowchart.edges;
  const nodeRoutes = new Set(nodes.map((n) => n.route.trim()));
  const p0Linked = p0Features.filter((f) => nodeRoutes.has(f.linkedRoute.trim())).length;
  const hasEntry = nodes.some((n) => n.type === "entry");
  const hasConversion = nodes.some((n) => n.type === "conversion" || n.type === "action");
  const connectedIds = new Set([...edges.map((e) => e.source), ...edges.map((e) => e.target)]);
  const orphanCount = nodes.length > 1 ? nodes.filter((n) => !connectedIds.has(n.id)).length : 0;

  let flowScore = 0;
  if (nodes.length >= 4) flowScore += 30;
  else if (nodes.length >= 2) flowScore += 18;
  if (hasEntry && hasConversion) flowScore += 25;
  if (orphanCount === 0 && nodes.length > 0) flowScore += 20;
  const linkRatio = p0Features.length > 0 ? p0Linked / p0Features.length : 1;
  flowScore += Math.round(linkRatio * 25);

  checks.push({
    id: "flow-p0-coverage",
    category: "flowchart",
    label: "Keterhubungan Fitur P0 ke Rute Flowchart",
    status: linkRatio >= 0.8 ? "pass" : linkRatio >= 0.5 ? "warn" : "fail",
    detail: `${p0Linked}/${p0Features.length} fitur P0 terpetakan pada ${nodes.length} node`,
    autoFixable: false,
  });

  checks.push({
    id: "flow-orphans",
    category: "flowchart",
    label: "Integritas Koneksi Alur Pengguna",
    status: orphanCount === 0 && nodes.length > 0 ? "pass" : "warn",
    detail:
      nodes.length === 0
        ? "Kanvas belum memiliki node"
        : orphanCount === 0
          ? `${edges.length} edge aktif tanpa node terisolasi`
          : `${orphanCount} node belum terhubung ke alur utama`,
    autoFixable: false,
  });

  // 4. Anti-Generic Guardrail
  const usesBannedPurple =
    GENERIC_AI_HEX_BANLIST.includes(colors.primary.toUpperCase()) ||
    GENERIC_AI_HEX_BANLIST.includes(colors.secondary.toUpperCase());
  const usesDistinctTypography = fonts.display !== fonts.body;
  const hasCustomVibe = project.designTokens.vibe.length >= 2;
  const noBuzzwords = !/\b(Revolutionary|Game-changer|Cutting-edge|Next-generation)\b/i.test(
    project.documents.prdMd
  );

  let antiGeneric = 100;
  if (usesBannedPurple) antiGeneric -= 35;
  if (!usesDistinctTypography) antiGeneric -= 15;
  if (!hasCustomVibe) antiGeneric -= 15;
  if (!noBuzzwords) antiGeneric -= 15;
  antiGeneric = Math.max(0, antiGeneric);

  checks.push({
    id: "antigeneric-palette",
    category: "anti-generic",
    label: "Guardrail Palet Anti-Generik",
    status: usesBannedPurple ? "fail" : "pass",
    detail: usesBannedPurple
      ? "Terdeteksi aksen ungu/neon default AI; ganti dengan warna spesifik domain"
      : `Palet domain spesifik (${colors.primary} & ${colors.secondary})`,
    autoFixable: usesBannedPurple,
  });

  checks.push({
    id: "antigeneric-fonts",
    category: "anti-generic",
    label: "Pasangan Tipografi Berkarakter",
    status: usesDistinctTypography ? "pass" : "warn",
    detail: `${fonts.display} + ${fonts.body} + ${fonts.mono}`,
    autoFixable: false,
  });

  const overall = Math.round(
    prdScore * 0.25 + contrastCompliance * 0.3 + flowScore * 0.25 + antiGeneric * 0.2
  );

  return {
    score: {
      overall,
      prdSpecificity: prdScore,
      contrastCompliance,
      flowCompleteness: flowScore,
      antiGeneric,
    },
    checks,
  };
}

export function autoFixDesignTokens(tokens: DesignTokens): DesignTokens {
  const colors = { ...tokens.colors };

  // Replace banned AI neon purple with editorial cobalt if present
  if (GENERIC_AI_HEX_BANLIST.includes(colors.primary.toUpperCase())) {
    colors.primary = "#1D4ED8";
  }
  if (GENERIC_AI_HEX_BANLIST.includes(colors.secondary.toUpperCase())) {
    colors.secondary = "#C2410C";
  }

  colors.textPrimary = autoFixContrastColor(colors.textPrimary, colors.background, 7.0);
  colors.textMuted = autoFixContrastColor(colors.textMuted, colors.background, 4.75);
  colors.primary = autoFixContrastColor(colors.primary, colors.background, 4.65);
  colors.primaryForeground = pickReadableForeground(colors.primary);
  colors.secondary = autoFixContrastColor(colors.secondary, colors.surface, 4.55);

  return {
    ...tokens,
    colors,
  };
}
