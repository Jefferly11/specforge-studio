import { z } from "zod";

export const FlowNodeKindSchema = z.enum(["entry", "page", "action", "conversion"]);
export type FlowNodeKind = z.infer<typeof FlowNodeKindSchema>;

export const FlowNodeItemSchema = z.object({
  id: z.string().min(1),
  type: FlowNodeKindSchema,
  label: z.string().min(1),
  route: z.string().min(1),
  components: z.array(z.string()).default([]),
  position: z
    .object({
      x: z.number(),
      y: z.number(),
    })
    .optional(),
});
export type FlowNodeItem = z.infer<typeof FlowNodeItemSchema>;

export const FlowEdgeItemSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  target: z.string().min(1),
  label: z.string().default(""),
});
export type FlowEdgeItem = z.infer<typeof FlowEdgeItemSchema>;

export const FeaturePrioritySchema = z.enum(["P0", "P1", "P2"]);
export type FeaturePriority = z.infer<typeof FeaturePrioritySchema>;

export const FeatureSpecSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  priority: FeaturePrioritySchema,
  summary: z.string().min(1),
  acceptanceCriteria: z.string().min(1),
  linkedRoute: z.string().min(1),
});
export type FeatureSpec = z.infer<typeof FeatureSpecSchema>;

const HexColorSchema = z
  .string()
  .regex(/^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/, "Invalid hex color");

export const DesignTokensSchema = z.object({
  vibe: z.array(z.string()).min(1),
  fonts: z.object({
    display: z.string().min(1),
    body: z.string().min(1),
    mono: z.string().min(1),
  }),
  radius: z.object({
    sm: z.number().min(0).max(24).default(8),
    md: z.number().min(0).max(32).default(12),
    lg: z.number().min(0).max(40).default(16),
  }),
  colors: z.object({
    background: HexColorSchema,
    surface: HexColorSchema,
    primary: HexColorSchema,
    primaryForeground: HexColorSchema,
    secondary: HexColorSchema,
    border: HexColorSchema,
    textPrimary: HexColorSchema,
    textMuted: HexColorSchema,
  }),
});
export type DesignTokens = z.infer<typeof DesignTokensSchema>;

export const QualityScoreSchema = z.object({
  overall: z.number().min(0).max(100),
  prdSpecificity: z.number().min(0).max(100),
  contrastCompliance: z.number().min(0).max(100),
  flowCompleteness: z.number().min(0).max(100),
  antiGeneric: z.number().min(0).max(100),
});
export type QualityScore = z.infer<typeof QualityScoreSchema>;

export const BlueprintDocumentsSchema = z.object({
  readmeMd: z.string().min(1),
  prdMd: z.string().min(1),
  designMd: z.string().min(1),
  sitemapMd: z.string().min(1),
  geminiMd: z.string().min(1),
  cursorRules: z.string().min(1),
  claudeMd: z.string().min(1),
  promptsMd: z.string().min(1),
});
export type BlueprintDocuments = z.infer<typeof BlueprintDocumentsSchema>;

export const BlueprintVersionSchema = z.object({
  version: z.number().int().min(1),
  createdAt: z.string(),
  note: z.string(),
  designTokens: DesignTokensSchema,
  flowchart: z.object({
    nodes: z.array(FlowNodeItemSchema),
    edges: z.array(FlowEdgeItemSchema),
  }),
  documents: BlueprintDocumentsSchema,
});
export type BlueprintVersion = z.infer<typeof BlueprintVersionSchema>;

export const BlueprintProjectSchema = z.object({
  id: z.string().min(1),
  projectName: z.string().min(1),
  userPrompt: z.string().min(1),
  industry: z.string().min(1),
  targetStack: z.string().min(1),
  complexity: z.enum(["Focused MVP", "Full Product", "Interactive Editorial"]).default("Full Product"),
  updatedAt: z.string(),
  createdAt: z.string(),
  isDemo: z.boolean().default(false),
  extractedPalette: z.array(z.string()).default([]),
  features: z.array(FeatureSpecSchema).default([]),
  sampleData: z.record(z.unknown()).default({}),
  designTokens: DesignTokensSchema,
  flowchart: z.object({
    nodes: z.array(FlowNodeItemSchema),
    edges: z.array(FlowEdgeItemSchema),
  }),
  documents: BlueprintDocumentsSchema,
  versions: z.array(BlueprintVersionSchema).default([]),
  currentVersion: z.number().int().min(1).default(1),
});
export type BlueprintProject = z.infer<typeof BlueprintProjectSchema>;

/**
 * Attempts to repair malformed JSON responses returned by small local or cloud models
 * (markdown code fences, trailing commas, or leading prose) before Zod validation.
 */
export function parseAndRepairJson<T>(raw: string): T | null {
  if (!raw || typeof raw !== "string") return null;
  let cleaned = raw.trim();
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    cleaned = fenceMatch[1].trim();
  }
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }
  cleaned = cleaned.replace(/,\s*([}\]])/g, "$1");
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
}
