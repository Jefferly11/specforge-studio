"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ReactFlow,
  Controls,
  MiniMap,
  Handle,
  Position,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type EdgeChange,
  type NodeChange,
  type NodeProps,
  type ReactFlowInstance,
} from "@xyflow/react";
import { toPng, toSvg } from "html-to-image";
import {
  Check,
  Code2,
  Copy,
  Download,
  GitBranch,
  LayoutGrid,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type {
  BlueprintProject,
  FlowEdgeItem,
  FlowNodeItem,
  FlowNodeKind,
} from "@/lib/agent/schema";
import {
  NODE_KIND_META,
  generateMermaidFromFlow,
  layoutFlowElements,
  toReactFlowEdges,
  toReactFlowNodes,
} from "@/lib/flowchart";

interface BlueprintNodeData extends Record<string, unknown> {
  label: string;
  route: string;
  kind: FlowNodeKind;
  components: string[];
}

function BlueprintFlowNode({ data, selected }: NodeProps) {
  const nodeData = data as BlueprintNodeData;
  const meta = NODE_KIND_META[nodeData.kind] ?? NODE_KIND_META.page;

  return (
    <div
      className="w-[248px] rounded-xl border-[1.5px] p-3.5 transition-shadow"
      style={{
        backgroundColor: meta.bgVar,
        borderColor: selected ? "var(--primary)" : meta.borderVar,
        color: meta.textVar,
        boxShadow: selected ? "var(--shadow-active)" : "none",
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-primary"
      />
      <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-semibold">
        <span>{meta.label}</span>
        <span className="truncate opacity-85">{nodeData.route}</span>
      </div>
      <p className="mt-1.5 font-display text-sm font-bold leading-snug">{nodeData.label}</p>
      {nodeData.components.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {nodeData.components.slice(0, 3).map((comp) => (
            <span
              key={comp}
              className="rounded px-1.5 py-0.5 text-[10px] font-medium"
              style={{
                backgroundColor: "rgba(255,255,255,0.5)",
                color: "inherit",
              }}
            >
              {comp}
            </span>
          ))}
          {nodeData.components.length > 3 && (
            <span className="px-1 text-[10px] opacity-80">
              +{nodeData.components.length - 3}
            </span>
          )}
        </div>
      )}
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-secondary"
      />
    </div>
  );
}

const nodeTypes = { blueprintNode: BlueprintFlowNode };

interface FlowchartStudioTabProps {
  project: BlueprintProject;
  splitView: boolean;
  onUpdateFlowchart: (nodes: FlowNodeItem[], edges: FlowEdgeItem[], note?: string) => void;
}

export function FlowchartStudioTab({
  project,
  splitView,
  onUpdateFlowchart,
}: FlowchartStudioTabProps) {
  const canvasWrapperRef = useRef<HTMLDivElement>(null);
  const rfInstanceRef = useRef<ReactFlowInstance | null>(null);
  const [viewMode, setViewMode] = useState<"userflow" | "sitemap">("userflow");
  const [showMermaidCode, setShowMermaidCode] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    project.flowchart.nodes[0]?.id ?? null
  );
  const [newCompName, setNewCompName] = useState("");
  const [connectTargetId, setConnectTargetId] = useState("");
  const [connectEdgeLabel, setConnectEdgeLabel] = useState("");
  const [copiedMermaid, setCopiedMermaid] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const [rfNodes, setRfNodes] = useState(() => toReactFlowNodes(project.flowchart.nodes));
  const [rfEdges, setRfEdges] = useState(() => toReactFlowEdges(project.flowchart.edges));

  useEffect(() => {
    setRfNodes(toReactFlowNodes(project.flowchart.nodes));
    setRfEdges(toReactFlowEdges(project.flowchart.edges));
  }, [project.flowchart.nodes, project.flowchart.edges]);

  const selectedNode = useMemo(
    () => project.flowchart.nodes.find((n) => n.id === selectedNodeId) ?? null,
    [project.flowchart.nodes, selectedNodeId]
  );

  const mermaidCode = useMemo(
    () => generateMermaidFromFlow(project.flowchart.nodes, project.flowchart.edges, viewMode),
    [project.flowchart.nodes, project.flowchart.edges, viewMode]
  );

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      setRfNodes((nds) => {
        const updated = applyNodeChanges(changes, nds);
        const hasPositionEnd = changes.some((c) => c.type === "position" && c.dragging === false);
        if (hasPositionEnd) {
          const synced: FlowNodeItem[] = project.flowchart.nodes.map((item) => {
            const match = updated.find((u) => u.id === item.id);
            return match
              ? { ...item, position: { x: Math.round(match.position.x), y: Math.round(match.position.y) } }
              : item;
          });
          onUpdateFlowchart(synced, project.flowchart.edges);
        }
        return updated;
      });
    },
    [project.flowchart.nodes, project.flowchart.edges, onUpdateFlowchart]
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      setRfEdges((eds) => applyEdgeChanges(changes, eds));
    },
    []
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return;
      const newEdge: FlowEdgeItem = {
        id: `e-${connection.source}-${connection.target}-${Date.now().toString(36)}`,
        source: connection.source,
        target: connection.target,
        label: "Lanjut",
      };
      setRfEdges((eds) => addEdge(connection, eds));
      onUpdateFlowchart(project.flowchart.nodes, [...project.flowchart.edges, newEdge]);
    },
    [project.flowchart.nodes, project.flowchart.edges, onUpdateFlowchart]
  );

  const handleAutoLayout = (nextDir: "LR" | "TB") => {
    const laidOut = layoutFlowElements(project.flowchart.nodes, project.flowchart.edges, nextDir);
    onUpdateFlowchart(laidOut, project.flowchart.edges);
    setTimeout(() => rfInstanceRef.current?.fitView({ padding: 0.2, duration: 240 }), 60);
  };

  const handleSwitchMode = (mode: "userflow" | "sitemap") => {
    setViewMode(mode);
    handleAutoLayout(mode === "sitemap" ? "TB" : "LR");
  };

  const handleAddNode = () => {
    const nextNum = project.flowchart.nodes.length + 1;
    const newId = `n${Date.now().toString(36).slice(-4)}`;
    const newNode: FlowNodeItem = {
      id: newId,
      type: nextNum === 1 ? "entry" : "page",
      label: nextNum === 1 ? "Halaman Beranda" : `Halaman Baru ${nextNum}`,
      route: nextNum === 1 ? "/" : `/page-${nextNum}`,
      components: ["Header", "Main Content"],
    };
    const lastNode = project.flowchart.nodes[project.flowchart.nodes.length - 1];
    const nextEdges = lastNode
      ? [
          ...project.flowchart.edges,
          { id: `e-${lastNode.id}-${newId}`, source: lastNode.id, target: newId, label: "Buka" },
        ]
      : project.flowchart.edges;
    const laidOut = layoutFlowElements(
      [...project.flowchart.nodes, newNode],
      nextEdges,
      viewMode === "sitemap" ? "TB" : "LR"
    );
    onUpdateFlowchart(laidOut, nextEdges, `Tambah node ${newNode.label}`);
    setSelectedNodeId(newId);
  };

  const updateSelectedNode = (patch: Partial<FlowNodeItem>) => {
    if (!selectedNode) return;
    const nextNodes = project.flowchart.nodes.map((n) =>
      n.id === selectedNode.id ? { ...n, ...patch } : n
    );
    onUpdateFlowchart(nextNodes, project.flowchart.edges);
  };

  const handleAddComponent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNode || !newCompName.trim()) return;
    updateSelectedNode({
      components: [...selectedNode.components, newCompName.trim()],
    });
    setNewCompName("");
  };

  const handleRemoveComponent = (comp: string) => {
    if (!selectedNode) return;
    updateSelectedNode({
      components: selectedNode.components.filter((c) => c !== comp),
    });
  };

  const handleConnectFromInspector = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNode || !connectTargetId || connectTargetId === selectedNode.id) return;
    const nextEdge: FlowEdgeItem = {
      id: `e-${selectedNode.id}-${connectTargetId}-${Date.now().toString(36)}`,
      source: selectedNode.id,
      target: connectTargetId,
      label: connectEdgeLabel.trim() || "Navigasi",
    };
    onUpdateFlowchart(project.flowchart.nodes, [...project.flowchart.edges, nextEdge]);
    setConnectTargetId("");
    setConnectEdgeLabel("");
  };

  const handleDeleteSelectedNode = () => {
    if (!selectedNode) return;
    const remainingNodes = project.flowchart.nodes.filter((n) => n.id !== selectedNode.id);
    const remainingEdges = project.flowchart.edges.filter(
      (e) => e.source !== selectedNode.id && e.target !== selectedNode.id
    );
    onUpdateFlowchart(remainingNodes, remainingEdges, `Hapus node ${selectedNode.label}`);
    setSelectedNodeId(remainingNodes[0]?.id ?? null);
  };

  const handleExportImage = async (format: "png" | "svg") => {
    if (!canvasWrapperRef.current) return;
    try {
      const dataUrl =
        format === "png"
          ? await toPng(canvasWrapperRef.current, { pixelRatio: 2 })
          : await toSvg(canvasWrapperRef.current);
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `${project.id}-flowchart.${format}`;
      a.click();
      setExportStatus(`Diagram diekspor sebagai .${format.toUpperCase()}`);
      setTimeout(() => setExportStatus(null), 2200);
    } catch {
      setExportStatus("Ekspor gambar tidak didukung pada browser ini. Gunakan unduh .mmd.");
      setTimeout(() => setExportStatus(null), 2600);
    }
  };

  const handleDownloadMermaid = () => {
    const blob = new Blob([mermaidCode + "\n"], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project.id}-flowchart.mmd`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setExportStatus("File flowchart.mmd berhasil diunduh.");
    setTimeout(() => setExportStatus(null), 2000);
  };

  const handleCopyMermaid = async () => {
    try {
      await navigator.clipboard.writeText(mermaidCode);
    } catch {
      // Clipboard fallback
    }
    setCopiedMermaid(true);
    setTimeout(() => setCopiedMermaid(false), 1600);
  };

  return (
    <div className="space-y-4">
      {/* Flowchart Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-border bg-surface p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-border bg-surface-subtle p-1">
            <button
              type="button"
              onClick={() => handleSwitchMode("userflow")}
              className={`min-h-[38px] rounded-md px-3 text-xs font-semibold transition-colors ${
                viewMode === "userflow"
                  ? "bg-surface text-primary shadow-xs"
                  : "text-muted hover:text-ink"
              }`}
            >
              User Flow
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode("sitemap")}
              className={`min-h-[38px] rounded-md px-3 text-xs font-semibold transition-colors ${
                viewMode === "sitemap"
                  ? "bg-surface text-primary shadow-xs"
                  : "text-muted hover:text-ink"
              }`}
            >
              Sitemap
            </button>
          </div>

          <button
            type="button"
            onClick={handleAddNode}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tambah Node</span>
          </button>

          <button
            type="button"
            onClick={() => handleAutoLayout(viewMode === "sitemap" ? "TB" : "LR")}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-ink hover:bg-surface-subtle"
          >
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Auto-Layout</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {!splitView && (
            <button
              type="button"
              onClick={() => setShowMermaidCode((v) => !v)}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium ${
                showMermaidCode
                  ? "border-primary bg-surface-subtle text-primary"
                  : "border-border bg-surface text-ink hover:bg-surface-subtle"
              }`}
            >
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mermaid</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleExportImage("svg")}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-border bg-surface px-2.5 font-mono text-xs text-ink hover:bg-surface-subtle"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>SVG</span>
          </button>
          <button
            type="button"
            onClick={() => void handleExportImage("png")}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-border bg-surface px-2.5 font-mono text-xs text-ink hover:bg-surface-subtle"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>PNG</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadMermaid}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-border bg-surface px-2.5 font-mono text-xs text-ink hover:bg-surface-subtle"
          >
            <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
            <span>.mmd</span>
          </button>
        </div>
      </div>

      {exportStatus && (
        <div
          role="status"
          className="rounded-lg border border-success bg-success-bg px-3.5 py-2 font-mono text-xs text-success"
        >
          {exportStatus}
        </div>
      )}

      {/* Legend Strip */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {(Object.keys(NODE_KIND_META) as FlowNodeKind[]).map((k) => {
          const m = NODE_KIND_META[k];
          return (
            <span
              key={k}
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold"
              style={{
                backgroundColor: m.bgVar,
                borderColor: m.borderVar,
                color: m.textVar,
              }}
            >
              {m.label}
            </span>
          );
        })}
        <span className="ml-auto font-mono text-[11px] text-muted">
          Klik node untuk inspeksi · Tarik handle untuk hubungkan alur
        </span>
      </div>

      {/* Canvas + Inspector Grid */}
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div
          ref={canvasWrapperRef}
          data-cursor="Zoom"
          className="drafting-canvas-grid relative h-[460px] overflow-hidden rounded-xl border border-border sm:h-[520px]"
        >
          {project.flowchart.nodes.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center p-6 text-center">
              <p className="font-display text-base font-bold text-ink">
                Kanvas flowchart masih kosong
              </p>
              <p className="mt-1 max-w-sm text-xs text-muted">
                Tambahkan node pertama untuk mulai memetakan rute halaman dan menyinkronkannya ke sitemap.md.
              </p>
              <button
                type="button"
                onClick={handleAddNode}
                className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Tambah Node Awal</span>
              </button>
            </div>
          ) : (
            <ReactFlow
              nodes={rfNodes}
              edges={rfEdges}
              nodeTypes={nodeTypes}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onNodeClick={(_, node) => setSelectedNodeId(node.id)}
              onInit={(inst) => {
                rfInstanceRef.current = inst;
              }}
              fitView
              fitViewOptions={{ padding: 0.24 }}
              proOptions={{ hideAttribution: true }}
            >
              <Controls position="bottom-left" />
              <MiniMap
                position="bottom-right"
                pannable
                zoomable
                className="hidden sm:block"
              />
            </ReactFlow>
          )}
        </div>

        {/* Node Inspector Panel */}
        <aside
          aria-label="Inspektor Node Flowchart"
          className="flex flex-col rounded-xl border border-border bg-surface p-4"
        >
          {selectedNode ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-2.5">
                <div>
                  <p className="font-mono text-[11px] font-semibold text-primary">
                    NODE INSPECTOR
                  </p>
                  <h3 className="font-display text-sm font-bold text-ink">
                    {selectedNode.label}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleDeleteSelectedNode}
                  aria-label={`Hapus node ${selectedNode.label}`}
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-border text-danger hover:bg-danger-bg"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-2.5">
                <div>
                  <label htmlFor="node-label-input" className="block text-xs font-semibold text-ink">
                    Judul Halaman / Langkah
                  </label>
                  <input
                    id="node-label-input"
                    type="text"
                    value={selectedNode.label}
                    onChange={(e) => updateSelectedNode({ label: e.target.value })}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-border bg-background px-3 text-sm text-ink"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="node-route-input" className="block text-xs font-semibold text-ink">
                      Rute URL
                    </label>
                    <input
                      id="node-route-input"
                      type="text"
                      value={selectedNode.route}
                      onChange={(e) => updateSelectedNode({ route: e.target.value })}
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-border bg-background px-2.5 font-mono text-xs text-ink"
                    />
                  </div>
                  <div>
                    <label htmlFor="node-type-select" className="block text-xs font-semibold text-ink">
                      Tipe Node
                    </label>
                    <select
                      id="node-type-select"
                      value={selectedNode.type}
                      onChange={(e) =>
                        updateSelectedNode({ type: e.target.value as FlowNodeKind })
                      }
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-border bg-background px-2 text-xs text-ink"
                    >
                      <option value="entry">Entry</option>
                      <option value="page">Page</option>
                      <option value="action">Action</option>
                      <option value="conversion">Conversion</option>
                    </select>
                  </div>
                </div>

                {/* Components Editor */}
                <div>
                  <p className="text-xs font-semibold text-ink">Komponen pada Halaman</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {selectedNode.components.map((comp) => (
                      <span
                        key={comp}
                        className="inline-flex items-center gap-1 rounded-md border border-border bg-surface-subtle px-2 py-1 text-xs text-ink"
                      >
                        <span>{comp}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveComponent(comp)}
                          aria-label={`Hapus komponen ${comp}`}
                          className="text-muted hover:text-danger"
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <form onSubmit={handleAddComponent} className="mt-2 flex gap-1.5">
                    <input
                      type="text"
                      aria-label="Tambah nama komponen"
                      value={newCompName}
                      onChange={(e) => setNewCompName(e.target.value)}
                      placeholder="Contoh: Nutrition Calculator"
                      className="min-h-[40px] flex-1 rounded-lg border border-border bg-background px-2.5 text-xs text-ink"
                    />
                    <button
                      type="submit"
                      className="min-h-[40px] rounded-lg border border-border bg-surface-subtle px-3 text-xs font-semibold text-ink hover:border-primary"
                    >
                      Tambah
                    </button>
                  </form>
                </div>

                {/* Connect Edge from Inspector (keyboard accessible alternative to drag-connect) */}
                {project.flowchart.nodes.length > 1 && (
                  <form
                    onSubmit={handleConnectFromInspector}
                    className="space-y-2 border-t border-border pt-3"
                  >
                    <p className="text-xs font-semibold text-ink">Hubungkan ke Node Tujuan</p>
                    <select
                      aria-label="Pilih node tujuan"
                      value={connectTargetId}
                      onChange={(e) => setConnectTargetId(e.target.value)}
                      className="min-h-[40px] w-full rounded-lg border border-border bg-background px-2.5 text-xs text-ink"
                    >
                      <option value="">Pilih tujuan...</option>
                      {project.flowchart.nodes
                        .filter((n) => n.id !== selectedNode.id)
                        .map((n) => (
                          <option key={n.id} value={n.id}>
                            {n.label} ({n.route})
                          </option>
                        ))}
                    </select>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        aria-label="Label panah koneksi"
                        value={connectEdgeLabel}
                        onChange={(e) => setConnectEdgeLabel(e.target.value)}
                        placeholder="Label aksi (mis. Pesan)"
                        className="min-h-[40px] flex-1 rounded-lg border border-border bg-background px-2.5 text-xs text-ink"
                      />
                      <button
                        type="submit"
                        disabled={!connectTargetId}
                        className="min-h-[40px] rounded-lg bg-secondary px-3 text-xs font-semibold text-secondary-foreground disabled:opacity-45"
                      >
                        Sambung
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
              <p className="text-sm font-semibold text-ink">Pilih node pada kanvas</p>
              <p className="mt-1 text-xs text-muted">
                Klik salah satu kartu halaman untuk mengubah rute, daftar komponen, atau koneksi alurnya.
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* Synced Mermaid & sitemap.md Preview */}
      {(splitView || showMermaidCode) && (
        <section className="rounded-xl border border-border bg-surface">
          <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <span className="font-mono text-xs font-semibold text-ink">
              sitemap.md · Sinkronisasi Mermaid Otomatis
            </span>
            <button
              type="button"
              onClick={handleCopyMermaid}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-border bg-surface-subtle px-3 text-xs font-medium text-ink hover:border-primary"
            >
              {copiedMermaid ? (
                <>
                  <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                  <span>Mermaid Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Salin Mermaid</span>
                </>
              )}
            </button>
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-ink">
            <code>{mermaidCode}</code>
          </pre>
        </section>
      )}
    </div>
  );
}
