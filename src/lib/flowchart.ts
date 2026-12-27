import dagre from "@dagrejs/dagre";
import type { Edge, Node } from "@xyflow/react";
import type { FlowEdgeItem, FlowNodeItem, FlowNodeKind } from "@/lib/agent/schema";

export const NODE_WIDTH = 256;
export const NODE_HEIGHT = 122;

export function layoutFlowElements(
  nodes: FlowNodeItem[],
  edges: FlowEdgeItem[],
  direction: "TB" | "LR" = "LR"
): FlowNodeItem[] {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: direction,
    nodesep: direction === "LR" ? 56 : 48,
    ranksep: direction === "LR" ? 110 : 90,
    marginx: 32,
    marginy: 32,
  });

  for (const n of nodes) {
    g.setNode(n.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  }
  for (const e of edges) {
    if (nodes.some((n) => n.id === e.source) && nodes.some((n) => n.id === e.target)) {
      g.setEdge(e.source, e.target);
    }
  }

  dagre.layout(g);

  return nodes.map((n) => {
    const pos = g.node(n.id);
    return {
      ...n,
      position: pos
        ? {
            x: Math.round(pos.x - NODE_WIDTH / 2),
            y: Math.round(pos.y - NODE_HEIGHT / 2),
          }
        : n.position ?? { x: 40, y: 40 },
    };
  });
}

export function toReactFlowNodes(nodes: FlowNodeItem[]): Node[] {
  return nodes.map((n, index) => ({
    id: n.id,
    type: "blueprintNode",
    position: n.position ?? { x: 40 + index * 300, y: 80 },
    data: {
      label: n.label,
      route: n.route,
      kind: n.type,
      components: n.components,
    },
  }));
}

export function toReactFlowEdges(edges: FlowEdgeItem[]): Edge[] {
  return edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    label: e.label,
    type: "smoothstep",
    animated: false,
    style: {
      stroke: "var(--secondary)",
      strokeWidth: 2,
    },
    labelStyle: {
      fill: "var(--text-primary)",
      fontSize: 11,
      fontWeight: 600,
      fontFamily: "var(--font-mono)",
    },
    labelBgStyle: {
      fill: "var(--surface)",
      stroke: "var(--border)",
      strokeWidth: 1,
    },
    labelBgPadding: [8, 4] as [number, number],
    labelBgBorderRadius: 6,
  }));
}

function sanitizeMermaidLabel(text: string): string {
  return text.replace(/["[\](){}]/g, "").trim();
}

export function generateMermaidFromFlow(
  nodes: FlowNodeItem[],
  edges: FlowEdgeItem[],
  mode: "userflow" | "sitemap" = "userflow"
): string {
  const dir = mode === "sitemap" ? "TD" : "LR";
  const lines: string[] = [`flowchart ${dir}`];

  for (const n of nodes) {
    const safeId = n.id.replace(/[^a-zA-Z0-9_]/g, "_");
    const safeLabel = `${sanitizeMermaidLabel(n.label)} (${n.route})`;
    if (n.type === "entry") {
      lines.push(`  ${safeId}(["${safeLabel}"])`);
    } else if (n.type === "action") {
      lines.push(`  ${safeId}{{"${safeLabel}"}}`);
    } else if (n.type === "conversion") {
      lines.push(`  ${safeId}[["${safeLabel}"]]`);
    } else {
      lines.push(`  ${safeId}["${safeLabel}"]`);
    }
  }

  for (const e of edges) {
    const s = e.source.replace(/[^a-zA-Z0-9_]/g, "_");
    const t = e.target.replace(/[^a-zA-Z0-9_]/g, "_");
    const lbl = sanitizeMermaidLabel(e.label);
    if (lbl) {
      lines.push(`  ${s} -->|${lbl}| ${t}`);
    } else {
      lines.push(`  ${s} --> ${t}`);
    }
  }

  return lines.join("\n");
}

export function syncSitemapMarkdown(
  projectName: string,
  nodes: FlowNodeItem[],
  edges: FlowEdgeItem[]
): string {
  const mermaidBlock = generateMermaidFromFlow(nodes, edges, "userflow");
  const rows = nodes
    .map(
      (n) =>
        `| \`${n.route}\` | **${n.label}** | \`${n.type}\` | ${n.components.join(", ") || "Konten Utama"} |`
    )
    .join("\n");

  const scenarios = edges
    .map((e, i) => {
      const src = nodes.find((n) => n.id === e.source);
      const tgt = nodes.find((n) => n.id === e.target);
      if (!src || !tgt) return null;
      return `${i + 1}. Dari **${src.label}** (\`${src.route}\`), pengguna memilih aksi *${e.label || "Lanjut"}* menuju **${tgt.label}** (\`${tgt.route}\`).`;
    })
    .filter(Boolean)
    .join("\n");

  return `# Sitemap & User Flow: ${projectName}

## 1. Daftar Rute & Komponen Utama
| Route | Nama Halaman | Tipe Node | Komponen Inti |
|-------|--------------|-----------|---------------|
${rows || "| `/` | Beranda | `entry` | Hero, Navigasi |"}

## 2. Diagram Alur Pengguna (Mermaid)
\`\`\`mermaid
${mermaidBlock}
\`\`\`

## 3. Skenario Klik Kritis
${scenarios || "1. Pengguna membuka beranda dan menjelajahi fitur utama."}
`;
}

export const NODE_KIND_META: Record<
  FlowNodeKind,
  { label: string; bgVar: string; borderVar: string; textVar: string }
> = {
  entry: {
    label: "ENTRY",
    bgVar: "var(--node-entry-bg)",
    borderVar: "var(--node-entry-border)",
    textVar: "var(--node-entry-text)",
  },
  page: {
    label: "PAGE",
    bgVar: "var(--node-page-bg)",
    borderVar: "var(--node-page-border)",
    textVar: "var(--node-page-text)",
  },
  action: {
    label: "ACTION",
    bgVar: "var(--node-action-bg)",
    borderVar: "var(--node-action-border)",
    textVar: "var(--node-action-text)",
  },
  conversion: {
    label: "CONVERSION",
    bgVar: "var(--node-conversion-bg)",
    borderVar: "var(--node-conversion-border)",
    textVar: "var(--node-conversion-text)",
  },
};
