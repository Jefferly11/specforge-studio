import JSZip from "jszip";
import type { BlueprintProject } from "@/lib/agent/schema";
import { generateMermaidFromFlow } from "@/lib/flowchart";

function slugifyProjectName(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "specforge-blueprint";
}

export interface ExportManifestItem {
  filename: string;
  sizeBytes: number;
  description: string;
}

export function getBlueprintFiles(project: BlueprintProject): {
  filename: string;
  content: string;
  description: string;
}[] {
  const mermaidCode = generateMermaidFromFlow(
    project.flowchart.nodes,
    project.flowchart.edges,
    "userflow"
  );

  return [
    {
      filename: "README.md",
      content: project.documents.readmeMd,
      description: "Panduan paket blueprint dan langkah mulai cepat",
    },
    {
      filename: "PRD.md",
      content: project.documents.prdMd,
      description: "Spesifikasi produk, fitur MVP P0/P1/P2, dan contoh data",
    },
    {
      filename: "design.md",
      content: project.documents.designMd,
      description: "Sistem desain, palet warna teraudit WCAG, font, dan CSS Variables",
    },
    {
      filename: "sitemap.md",
      content: project.documents.sitemapMd,
      description: "Daftar rute, skenario klik kritis, dan diagram Mermaid",
    },
    {
      filename: "GEMINI.md",
      content: project.documents.geminiMd,
      description: "Aturan proyek permanen untuk Google Antigravity / Gemini",
    },
    {
      filename: ".cursorrules",
      content: project.documents.cursorRules,
      description: "Aturan proyek permanen untuk Cursor",
    },
    {
      filename: "CLAUDE.md",
      content: project.documents.claudeMd,
      description: "Aturan proyek permanen untuk Claude Code",
    },
    {
      filename: "prompts.md",
      content: project.documents.promptsMd,
      description: "4 tahap prompt eksekusi Outside-In siap salin",
    },
    {
      filename: "flowchart.mmd",
      content: mermaidCode + "\n",
      description: "File sumber diagram Mermaid siap render",
    },
  ];
}

export function getExportManifest(project: BlueprintProject): ExportManifestItem[] {
  const encoder = new TextEncoder();
  return getBlueprintFiles(project).map((f) => ({
    filename: f.filename,
    sizeBytes: encoder.encode(f.content).length,
    description: f.description,
  }));
}

export async function downloadBlueprintZip(project: BlueprintProject): Promise<{
  archiveName: string;
  fileCount: number;
  durationMs: number;
}> {
  const start = performance.now();
  const zip = new JSZip();
  const files = getBlueprintFiles(project);

  for (const file of files) {
    zip.file(file.filename, file.content);
  }

  const blob = await zip.generateAsync({ type: "blob" });
  const archiveName = `${slugifyProjectName(project.projectName)}-blueprint.zip`;

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = archiveName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1500);

  return {
    archiveName,
    fileCount: files.length,
    durationMs: Math.round(performance.now() - start),
  };
}
