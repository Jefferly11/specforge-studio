import {
  BlueprintProjectSchema,
  parseAndRepairJson,
  type BlueprintProject,
  type DesignTokens,
  type FeatureSpec,
  type FlowEdgeItem,
  type FlowNodeItem,
} from "@/lib/agent/schema";
import { auditBlueprint, autoFixDesignTokens } from "@/lib/auditor";
import { autoFixContrastColor, pickReadableForeground } from "@/lib/contrast";
import { syncDesignMarkdown } from "@/lib/designDocSync";
import { layoutFlowElements, syncSitemapMarkdown } from "@/lib/flowchart";

export type AiRuntimeMode = "demo" | "local" | "byok";

export interface AiRuntimeConfig {
  mode: AiRuntimeMode;
  localBaseUrl: string;
  localModel: string;
  byokProvider: "gemini" | "openai";
  byokApiKey: string;
  byokModel: string;
}

export interface GenerateBriefInput {
  prompt: string;
  projectName?: string;
  vibe: string[];
  targetStack: string;
  complexity: "Focused MVP" | "Full Product" | "Interactive Editorial";
  extractedPalette: string[];
}

export interface AgentStepUpdate {
  agentId: "strategist" | "art-director" | "ux-architect" | "quality-auditor";
  title: string;
  status: "pending" | "running" | "done" | "error";
  note: string;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function validateEndpointUrl(raw: string): string {
  const parsed = new URL(raw.trim());
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Endpoint AI harus menggunakan protokol http:// atau https://.");
  }
  return parsed.toString().replace(/\/+$/, "");
}

function detectDomainProfile(prompt: string) {
  const q = prompt.toLowerCase();
  if (/(makan|kuliner|restoran|kopi|kafe|bakery|food|menu|chef|roti|dapur|minum)/.test(q)) {
    return {
      industry: "Food & Beverage",
      defaultName: "Rasa Nusantara Kitchen",
      audience: "Pengunjung kuliner modern, keluarga, dan pencinta hidangan artisan lokal.",
      fonts: { display: "Fraunces", body: "Plus Jakarta Sans", mono: "JetBrains Mono" },
      colors: {
        background: "#FCF8F2",
        surface: "#FFFFFF",
        primary: "#B43E1B",
        primaryForeground: "#FFFFFF",
        secondary: "#2F5233",
        border: "#E8DFD1",
        textPrimary: "#1F1A17",
        textMuted: "#635850",
      },
      features: [
        {
          id: "F-01",
          title: "Interactive Sensory Hero & Menu Sorotan",
          priority: "P0" as const,
          summary: "Pembuka editorial dengan menu harian dapur, cerita rasa, dan akses langsung reservasi meja.",
          acceptanceCriteria: "Pengunjung dapat membuka pratinjau menu harian dan melompat ke reservasi dalam 1 klik.",
          linkedRoute: "/",
        },
        {
          id: "F-02",
          title: "Interactive Menu Explorer & Filter Alergen",
          priority: "P0" as const,
          summary: "Katalog menu berfilter kategori, level kepedasan, dan alergen dengan panel detail bahan.",
          acceptanceCriteria: "Filter memperbarui daftar menu tanpa reload dan menampilkan empty state bila hasil kosong.",
          linkedRoute: "/menu",
        },
        {
          id: "F-03",
          title: "Reservasi Meja & Pra-Pesan Hidangan",
          priority: "P0" as const,
          summary: "Pemilihan tanggal, jam, jumlah kursi, zona duduk, serta pemilihan hidangan pra-pesan.",
          acceptanceCriteria: "Validasi tanggal, kontak, dan kapasitas meja sebelum konfirmasi dikirim.",
          linkedRoute: "/reserve",
        },
        {
          id: "F-04",
          title: "Tiket Konfirmasi QR & Simpan Kalender",
          priority: "P0" as const,
          summary: "Ringkasan booking terverifikasi dengan QR pass dan unduhan jadwal kalender.",
          acceptanceCriteria: "Kode booking dan rincian kursi tampil lengkap serta siap ditunjukkan saat kedatangan.",
          linkedRoute: "/reserve/success",
        },
      ],
      nodes: [
        { id: "n1", type: "entry" as const, label: "Home & Sensory Hero", route: "/", components: ["Navbar", "Dish Hero", "Local Ingredients Story"] },
        { id: "n2", type: "page" as const, label: "Interactive Menu Explorer", route: "/menu", components: ["Category Tabs", "Spice & Allergen Filter", "Dish Drawer"] },
        { id: "n3", type: "action" as const, label: "Table Reservation & Pre-Order", route: "/reserve", components: ["Date & Seat Picker", "Dish Selector", "Booking Summary"] },
        { id: "n4", type: "conversion" as const, label: "Booking Confirmed & QR Pass", route: "/reserve/success", components: ["QR Pass", "Calendar Export", "Share Link"] },
      ],
      edges: [
        { id: "e1-2", source: "n1", target: "n2", label: "Jelajahi Menu" },
        { id: "e1-3", source: "n1", target: "n3", label: "Pesan Meja" },
        { id: "e2-3", source: "n2", target: "n3", label: "Tambah ke Reservasi" },
        { id: "e3-4", source: "n3", target: "n4", label: "Konfirmasi Booking" },
      ],
      sampleData: {
        kitchen: "Rasa Nusantara Kitchen",
        featuredDishes: [
          { name: "Ayam Panggang Bumbu Kluwek", spiceLevel: 2, allergens: ["Kacang"], priceIdr: 92000 },
          { name: "Tuna Asap Sambal Matah", spiceLevel: 3, allergens: ["Ikan"], priceIdr: 118000 },
        ],
      },
    };
  }

  if (/(saas|dashboard|analytics|crm|fintech|keuangan|invoice|monitor|api|dev)/.test(q)) {
    return {
      industry: "SaaS & Developer Tools",
      defaultName: "MetricLedger Console",
      audience: "Tim produk, engineer backend, dan operator operasional yang membutuhkan kejelasan data harian.",
      fonts: { display: "Space Grotesk", body: "IBM Plex Sans", mono: "JetBrains Mono" },
      colors: {
        background: "#F5F7FA",
        surface: "#FFFFFF",
        primary: "#0F4C81",
        primaryForeground: "#FFFFFF",
        secondary: "#B45309",
        border: "#D8E0EA",
        textPrimary: "#111827",
        textMuted: "#4B5563",
      },
      features: [
        {
          id: "F-01",
          title: "Priority Action Queue & Status Overview",
          priority: "P0" as const,
          summary: "Layar utama berfokus pada item yang memerlukan tindakan segera beserta filter status.",
          acceptanceCriteria: "Filter mengubah baris secara langsung dan empty state muncul ketika antrean bersih.",
          linkedRoute: "/",
        },
        {
          id: "F-02",
          title: "Detailed Records Inspector",
          priority: "P0" as const,
          summary: "Eksplorasi data terstruktur dengan pencarian instan, pengurutan kolom, dan detail samping.",
          acceptanceCriteria: "Pencarian dan pengurutan merespons di bawah 100ms pada dataset klien.",
          linkedRoute: "/records",
        },
        {
          id: "F-03",
          title: "Rule & Workflow Composer",
          priority: "P0" as const,
          summary: "Formulir pembuatan aturan otomasi atau peringatan dengan validasi skema Zod.",
          acceptanceCriteria: "Input invalid menampilkan pesan spesifik per kolom dan mencegah submit kosong.",
          linkedRoute: "/rules/new",
        },
        {
          id: "F-04",
          title: "Audit Report & Export Center",
          priority: "P0" as const,
          summary: "Unduhan laporan ringkasan operasional dalam format Markdown atau CSV.",
          acceptanceCriteria: "Tombol ekspor menghasilkan file valid yang langsung terunduh ke perangkat.",
          linkedRoute: "/reports",
        },
      ],
      nodes: [
        { id: "n1", type: "entry" as const, label: "Operations Queue Home", route: "/", components: ["Filter Bar", "Priority Queue", "Quick Action Bar"] },
        { id: "n2", type: "page" as const, label: "Records Explorer", route: "/records", components: ["Search Input", "Sortable Table", "Side Inspector"] },
        { id: "n3", type: "action" as const, label: "Workflow Rule Builder", route: "/rules/new", components: ["Condition Form", "Validation Preview", "Save Action"] },
        { id: "n4", type: "conversion" as const, label: "Exported Audit Report", route: "/reports", components: ["Summary View", "CSV/MD Download", "History Log"] },
      ],
      edges: [
        { id: "e1-2", source: "n1", target: "n2", label: "Buka Detail Data" },
        { id: "e2-3", source: "n2", target: "n3", label: "Buat Aturan Baru" },
        { id: "e3-4", source: "n3", target: "n4", label: "Simpan & Ekspor" },
      ],
      sampleData: {
        workspace: "production-ops",
        sampleItems: [
          { id: "REC-101", owner: "Tim Core", status: "Needs Review" },
          { id: "REC-102", owner: "Tim Payments", status: "Resolved" },
        ],
      },
    };
  }

  if (/(edtech|belajar|kursus|kampus|mahasiswa|sekolah|lms|kelas|modul)/.test(q)) {
    return {
      industry: "EdTech & Interactive Learning",
      defaultName: "RuangPraktik Academy",
      audience: "Mahasiswa, pembelajar mandiri, dan mentor yang menjalankan latihan berbasis proyek nyata.",
      fonts: { display: "Bricolage Grotesque", body: "Plus Jakarta Sans", mono: "JetBrains Mono" },
      colors: {
        background: "#F8F9F4",
        surface: "#FFFFFF",
        primary: "#1E4D2B",
        primaryForeground: "#FFFFFF",
        secondary: "#B84A14",
        border: "#DDE3D7",
        textPrimary: "#171C18",
        textMuted: "#4E5950",
      },
      features: [
        {
          id: "F-01",
          title: "Structured Curriculum Map",
          priority: "P0" as const,
          summary: "Peta jalur belajar yang menampilkan urutan modul, estimasi durasi, dan progres tersimpan.",
          acceptanceCriteria: "Pengguna dapat melanjutkan modul terakhir dan melihat status kelulusan tiap bab.",
          linkedRoute: "/",
        },
        {
          id: "F-02",
          title: "Interactive Practice Workspace",
          priority: "P0" as const,
          summary: "Area latihan interaktif dengan pratinjau langsung dan pengecekan kriteria otomatis.",
          acceptanceCriteria: "Perubahan jawaban memperbarui skor latihan dan catatan umpan balik secara langsung.",
          linkedRoute: "/practice",
        },
        {
          id: "F-03",
          title: "Project Submission & Rubric Check",
          priority: "P0" as const,
          summary: "Pengumpulan tugas akhir dengan daftar periksa rubrik dan catatan refleksi pembelajar.",
          acceptanceCriteria: "Validasi kolom tugas dan tautan pratinjau sebelum pengumpulan disimpan.",
          linkedRoute: "/submit",
        },
        {
          id: "F-04",
          title: "Completion Record & Portfolio Export",
          priority: "P0" as const,
          summary: "Ringkasan pencapaian modul siap dibagikan atau diekspor sebagai arsip portofolio.",
          acceptanceCriteria: "Menampilkan daftar proyek selesai beserta tombol unduh ringkasan.",
          linkedRoute: "/summary",
        },
      ],
      nodes: [
        { id: "n1", type: "entry" as const, label: "Curriculum Hub", route: "/", components: ["Track Map", "Module List", "Resume CTA"] },
        { id: "n2", type: "page" as const, label: "Interactive Practice Lab", route: "/practice", components: ["Split Editor", "Live Preview", "Auto Checks"] },
        { id: "n3", type: "action" as const, label: "Submit Rubric Form", route: "/submit", components: ["Rubric Checklist", "Notes Form", "Submit Action"] },
        { id: "n4", type: "conversion" as const, label: "Verified Progress Summary", route: "/summary", components: ["Completion Card", "Portfolio Bundle", "Next Track"] },
      ],
      edges: [
        { id: "e1-2", source: "n1", target: "n2", label: "Mulai Latihan" },
        { id: "e2-3", source: "n2", target: "n3", label: "Kumpulkan Hasil" },
        { id: "e3-4", source: "n3", target: "n4", label: "Selesaikan Modul" },
      ],
      sampleData: {
        program: "Frontend Systems Track",
        modules: [{ slug: "layout-rhythm", title: "Responsive Layout Systems", durationMin: 30 }],
      },
    };
  }

  return {
    industry: "Digital Product & Studio",
    defaultName: "Atelier Karya Web",
    audience: "Calon klien, tim produk, dan pengunjung web yang mencari pengalaman interaktif yang terarah.",
    fonts: { display: "Space Grotesk", body: "Plus Jakarta Sans", mono: "JetBrains Mono" },
    colors: {
      background: "#F7F6F2",
      surface: "#FFFFFF",
      primary: "#1D4ED8",
      primaryForeground: "#FFFFFF",
      secondary: "#C2410C",
      border: "#DFDBD0",
      textPrimary: "#141413",
      textMuted: "#52524E",
    },
    features: [
      {
        id: "F-01",
        title: "Editorial Landing & Interactive Showcase",
        priority: "P0" as const,
        summary: "Halaman pembuka dengan fokus produk yang jelas, navigasi bersih, dan pratinjau interaktif.",
        acceptanceCriteria: "Seluruh CTA mengarah ke tujuan nyata dan layout responsif di 375px sampai 1440px.",
        linkedRoute: "/",
      },
      {
        id: "F-02",
        title: "Interactive Catalog & Filter Explorer",
        priority: "P0" as const,
        summary: "Eksplorasi konten atau produk dengan penyaringan kategori, pencarian real-time, dan panel detail.",
        acceptanceCriteria: "Pencarian menyaring item secara instan dan menyediakan empty state yang jelas.",
        linkedRoute: "/explore",
      },
      {
        id: "F-03",
        title: "Structured Request & Inquiry Flow",
        priority: "P0" as const,
        summary: "Formulir aksi utama yang tervalidasi untuk memulai pesanan, pendaftaran, atau konsultasi.",
        acceptanceCriteria: "Validasi error per field tampil dengan teks deskriptif dan dapat diakses via keyboard.",
        linkedRoute: "/start",
      },
      {
        id: "F-04",
        title: "Confirmation & Actionable Receipt",
        priority: "P0" as const,
        summary: "Halaman konfirmasi ringkas dengan langkah lanjutan dan opsi ekspor ringkasan.",
        acceptanceCriteria: "Pengguna melihat ringkasan data yang dikirim beserta nomor referensi lokal.",
        linkedRoute: "/start/confirmed",
      },
    ],
    nodes: [
      { id: "n1", type: "entry" as const, label: "Editorial Landing", route: "/", components: ["Navbar", "Interactive Hero", "Featured Highlights"] },
      { id: "n2", type: "page" as const, label: "Interactive Explorer", route: "/explore", components: ["Search & Filter Bar", "Catalog Grid", "Detail Drawer"] },
      { id: "n3", type: "action" as const, label: "Structured Brief Flow", route: "/start", components: ["Validated Form", "Scope Picker", "Review Summary"] },
      { id: "n4", type: "conversion" as const, label: "Confirmed Receipt", route: "/start/confirmed", components: ["Reference Summary", "Download Copy", "Return Action"] },
    ],
    edges: [
      { id: "e1-2", source: "n1", target: "n2", label: "Lihat Katalog" },
      { id: "e1-3", source: "n1", target: "n3", label: "Mulai Pengajuan" },
      { id: "e2-3", source: "n2", target: "n3", label: "Pilih & Lanjutkan" },
      { id: "e3-4", source: "n3", target: "n4", label: "Konfirmasi" },
    ],
    sampleData: {
      brand: "Atelier Karya Web",
      entries: [{ id: "ITEM-01", title: "Studi Kasus Utama", category: "Interactive Web" }],
    },
  };
}

function inferProjectName(prompt: string, fallback: string): string {
  const quoted = prompt.match(/["“']([^"”']{3,36})["”']/);
  if (quoted && quoted[1]) return quoted[1].trim();

  const words = prompt
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3 && !/^(saya|ingin|membuat|buatkan|website|interaktif|untuk|dengan|yang|dari|aplikasi|platform)$/i.test(w));

  if (words.length >= 2) {
    return words
      .slice(0, 3)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(" ");
  }
  return fallback;
}

async function tryExternalAiEnrichment(
  input: GenerateBriefInput,
  config: AiRuntimeConfig
): Promise<Partial<{
  projectName: string;
  industry: string;
  prdSummary: string;
  features: FeatureSpec[];
  nodes: FlowNodeItem[];
  edges: FlowEdgeItem[];
}> | null> {
  const systemPrompt = `Anda adalah SpecForge 4-Agent Blueprint Architect. Balas HANYA JSON valid tanpa markdown tambahan dengan struktur:
{
  "projectName": "Nama singkat",
  "industry": "Kategori industri",
  "prdSummary": "Ringkasan produk 2 kalimat konkret tanpa buzzword dan tanpa em dash",
  "features": [{"id":"F-01","title":"...","priority":"P0","summary":"...","acceptanceCriteria":"...","linkedRoute":"/"}],
  "nodes": [{"id":"n1","type":"entry","label":"...","route":"/","components":["Navbar","Hero"]}],
  "edges": [{"id":"e1-2","source":"n1","target":"n2","label":"..."}]
}`;

  const userMessage = `Ide website: ${input.prompt}
Target stack: ${input.targetStack}
Vibe: ${input.vibe.join(", ")}
Kompleksitas: ${input.complexity}
Palet referensi: ${input.extractedPalette.join(", ") || "Tentukan sesuai industri"}`;

  if (config.mode === "local") {
    const base = validateEndpointUrl(config.localBaseUrl);
    const response = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: config.localModel || "llama3.1",
        temperature: 0.4,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
      }),
    });
    if (!response.ok) {
      throw new Error(`Server AI lokal merespons HTTP ${response.status}.`);
    }
    const json = await response.json();
    const content = json?.choices?.[0]?.message?.content ?? "";
    return parseAndRepairJson(content);
  }

  if (config.mode === "byok") {
    if (!config.byokApiKey.trim()) {
      throw new Error("API Key BYOK belum diisi di Connection Drawer.");
    }
    if (config.byokProvider === "gemini") {
      const model = config.byokModel || "gemini-2.0-flash";
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(config.byokApiKey.trim())}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: `${systemPrompt}\n\n${userMessage}` }] }],
            generationConfig: { temperature: 0.4, responseMimeType: "application/json" },
          }),
        }
      );
      if (!response.ok) {
        throw new Error(`Gemini API merespons HTTP ${response.status}. Periksa API key Anda.`);
      }
      const json = await response.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
      return parseAndRepairJson(text);
    } else {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.byokApiKey.trim()}`,
        },
        body: JSON.stringify({
          model: config.byokModel || "gpt-4o-mini",
          temperature: 0.4,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userMessage },
          ],
        }),
      });
      if (!response.ok) {
        throw new Error(`OpenAI API merespons HTTP ${response.status}. Periksa API key Anda.`);
      }
      const json = await response.json();
      const content = json?.choices?.[0]?.message?.content ?? "";
      return parseAndRepairJson(content);
    }
  }

  return null;
}

export async function runFourAgentPipeline(
  input: GenerateBriefInput,
  config: AiRuntimeConfig,
  onStep: (steps: AgentStepUpdate[]) => void
): Promise<{ project: BlueprintProject; usedFallbackNotice?: string }> {
  const steps: AgentStepUpdate[] = [
    {
      agentId: "strategist",
      title: "Agent 1: Product & Domain Strategist",
      status: "running",
      note: "Membedah brief menjadi fitur P0/P1/P2 dan struktur data domain...",
    },
    {
      agentId: "art-director",
      title: "Agent 2: Anti-Generic Art Director",
      status: "pending",
      note: "Menyusun sistem warna konkret dan pasangan tipografi Google Fonts",
    },
    {
      agentId: "ux-architect",
      title: "Agent 3: UX Architect & Flowchart Builder",
      status: "pending",
      note: "Memetakan rute halaman, node semantik, dan sinkronisasi Mermaid",
    },
    {
      agentId: "quality-auditor",
      title: "Agent 4: Quality & Contrast Auditor",
      status: "pending",
      note: "Mengaudit rasio WCAG 2.1 AA (>= 4.5:1) dan konsistensi alur",
    },
  ];
  onStep([...steps]);

  const profile = detectDomainProfile(input.prompt);
  let aiDraft: Awaited<ReturnType<typeof tryExternalAiEnrichment>> = null;
  let usedFallbackNotice: string | undefined;

  if (config.mode !== "demo") {
    try {
      aiDraft = await tryExternalAiEnrichment(input, config);
    } catch (err) {
      const reason = err instanceof Error ? err.message : "Koneksi AI gagal.";
      usedFallbackNotice = `${reason} Sistem otomatis menggunakan Demo Mode deterministik agar blueprint tetap tersusun valid.`;
    }
  } else {
    await sleep(320);
  }

  const projectName =
    input.projectName?.trim() ||
    aiDraft?.projectName?.trim() ||
    inferProjectName(input.prompt, profile.defaultName);

  const industry = aiDraft?.industry?.trim() || profile.industry;
  const features =
    Array.isArray(aiDraft?.features) && aiDraft.features.length >= 2
      ? aiDraft.features
      : profile.features;

  steps[0] = {
    ...steps[0],
    status: "done",
    note: `${features.length} fitur domain ${industry} dan stack ${input.targetStack.split(" ")[0]} dikunci.`,
  };
  steps[1] = {
    ...steps[1],
    status: "running",
    note:
      input.extractedPalette.length > 0
        ? `Mengintegrasikan ${input.extractedPalette.length} warna hasil ekstraksi moodboard...`
        : "Menyusun palet domain anti-generik dan pasangan tipografi...",
  };
  onStep([...steps]);
  await sleep(config.mode === "demo" ? 320 : 120);

  // Merge moodboard extracted colors if user uploaded a reference screenshot
  const baseColors = { ...profile.colors };
  if (input.extractedPalette.length >= 2) {
    baseColors.primary = autoFixContrastColor(input.extractedPalette[0], baseColors.background, 4.65);
    baseColors.primaryForeground = pickReadableForeground(baseColors.primary);
    baseColors.secondary = autoFixContrastColor(input.extractedPalette[1], baseColors.surface, 4.55);
  }

  let designTokens: DesignTokens = {
    vibe: input.vibe.length > 0 ? input.vibe : ["Architectural Editorial", "Precision-Crafted"],
    fonts: profile.fonts,
    radius: { sm: 8, md: 12, lg: 16 },
    colors: baseColors,
  };

  steps[1] = {
    ...steps[1],
    status: "done",
    note: `Palet ${designTokens.colors.primary} / ${designTokens.colors.secondary} + ${designTokens.fonts.display} & ${designTokens.fonts.body}.`,
  };
  steps[2] = {
    ...steps[2],
    status: "running",
    note: "Menghitung tata letak dagre dan menyinkronkan diagram Mermaid...",
  };
  onStep([...steps]);
  await sleep(config.mode === "demo" ? 300 : 120);

  const rawNodes =
    Array.isArray(aiDraft?.nodes) && aiDraft.nodes.length >= 2 ? aiDraft.nodes : profile.nodes;
  const rawEdges =
    Array.isArray(aiDraft?.edges) && aiDraft.edges.length >= 1 ? aiDraft.edges : profile.edges;
  const nodes = layoutFlowElements(rawNodes, rawEdges, "LR");
  const edges = rawEdges;

  steps[2] = {
    ...steps[2],
    status: "done",
    note: `${nodes.length} node semantik dan ${edges.length} koneksi alur tersinkron ke sitemap.md.`,
  };
  steps[3] = {
    ...steps[3],
    status: "running",
    note: "Memverifikasi WCAG 2.1 AA, guardrail anti-generik, dan validasi skema Zod...",
  };
  onStep([...steps]);
  await sleep(config.mode === "demo" ? 280 : 120);

  // Auto-refine tokens through Auditor before first delivery
  designTokens = autoFixDesignTokens(designTokens);

  const now = new Date().toISOString();
  const designMd = syncDesignMarkdown(projectName, industry, designTokens);
  const sitemapMd = syncSitemapMarkdown(projectName, nodes, edges);

  const featureRows = features
    .map(
      (f) =>
        `| ${f.id} | **${f.title}** | \`${f.priority}\` | ${f.summary} | ${f.acceptanceCriteria} | \`${f.linkedRoute}\` |`
    )
    .join("\n");

  const prdSummary =
    aiDraft?.prdSummary?.trim() ||
    `Aplikasi web ${industry.toLowerCase()} berbasis ${input.targetStack} yang berfokus pada alur inti pengguna tanpa elemen dekoratif generik.`;

  const prdMd = `# PRD & Spesifikasi Produk: ${projectName}

## 1. Ringkasan & Tujuan
- **Brief Pengguna**: ${input.prompt.trim()}
- **Solusi Produk**: ${prdSummary}
- **Target Pengguna**: ${profile.audience}
- **Rekomendasi Stack**: ${input.targetStack}
- **Tingkat Kompleksitas**: ${input.complexity}

## 2. Daftar Fitur & Prioritas MVP
| ID | Fitur | Prioritas | Deskripsi | Kriteria Penerimaan | Rute |
|----|-------|-----------|-----------|---------------------|------|
${featureRows}

## 3. Contoh Struktur Data Awal
\`\`\`json
${JSON.stringify(profile.sampleData, null, 2)}
\`\`\`

## 4. Kebutuhan Non-Fungsional
- **Responsivitas Mobile-First**: Teruji penuh pada lebar 375px, 768px, 1280px, dan 1440px tanpa horizontal overflow.
- **Aksesibilitas WCAG 2.1 AA**: Rasio kontras minimal 4.5:1, navigasi keyboard lengkap, dan dukungan \`prefers-reduced-motion\`.
- **Keamanan & Privasi**: Validasi skema Zod, sanitasi teks input pengguna, dan penyimpanan kredensial yang aman.
`;

  const readmeMd = `# ${projectName} Blueprint Package

Paket perencanaan web siap eksekusi yang disusun oleh **SpecForge Studio** melalui 4-Agent Anti-Generic Pipeline.

## Dokumen di Dalam Paket
- \`PRD.md\`: Spesifikasi produk, prioritas MVP (P0/P1/P2), dan contoh data domain.
- \`design.md\`: Sistem desain teraudit WCAG 2.1 AA, tipografi Google Fonts, dan CSS Variables.
- \`sitemap.md\` & \`flowchart.mmd\`: Peta rute interaktif dan diagram alur Mermaid.
- \`GEMINI.md\`, \`.cursorrules\`, \`CLAUDE.md\`: Aturan permanen proyek untuk AI IDE.
- \`prompts.md\`: 4 tahap prompt pembangunan bertahap (Outside-In).
`;

  const geminiMd = `# Project Rules: ${projectName}

- Gunakan ${input.targetStack} serta primitif UI yang aksesibel (Radix UI / shadcn/ui).
- Wajib merujuk CSS Variables dari \`design.md\` dan tidak menaruh hardcoded color di komponen shell.
- Terapkan pasangan font \`${designTokens.fonts.display}\`, \`${designTokens.fonts.body}\`, dan \`${designTokens.fonts.mono}\`.
- Pastikan setiap tampilan data memiliki empty state, loading state, dan error state yang informatif.
- Verifikasi tampilan pada 375px, 768px, 1280px, dan 1440px sebelum rilis.
`;

  const promptsMd = `# 4-Stage Build Prompts (Outside-In): ${projectName}

## Tahap 1: Setup Proyek & Design Tokens
Inisialisasi proyek ${projectName} dengan ${input.targetStack}. Daftarkan Google Fonts (${designTokens.fonts.display}, ${designTokens.fonts.body}, ${designTokens.fonts.mono}) dan salin CSS Variables dari \`design.md\` ke \`globals.css\`.

## Tahap 2: Struktur Halaman & Data Awal
Bangun seluruh rute pada \`sitemap.md\` memakai struktur data awal di \`PRD.md\`. Pastikan seluruh navigasi aktif dan bebas tautan mati.

## Tahap 3: Fitur Interaktif & Validasi
Implementasikan seluruh fitur P0 dengan validasi Zod, kontrol interaktif penuh, dan penanganan error yang jelas.

## Tahap 4: Audit Responsif, Aksesibilitas & Performa
Uji seluruh skenario klik kritis pada 375px, 768px, 1280px, dan 1440px. Cek navigasi keyboard, kontras WCAG AA, dan kebersihan console.
`;

  const documents = {
    readmeMd,
    prdMd,
    designMd,
    sitemapMd,
    geminiMd,
    cursorRules: geminiMd.replace("# Project Rules:", "# Cursor Rules:"),
    claudeMd: geminiMd.replace("# Project Rules:", "# Claude Project Guide:"),
    promptsMd,
  };

  const draftProject: BlueprintProject = {
    id: `bp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    projectName,
    userPrompt: input.prompt.trim(),
    industry,
    targetStack: input.targetStack,
    complexity: input.complexity,
    createdAt: now,
    updatedAt: now,
    isDemo: false,
    extractedPalette: input.extractedPalette,
    features,
    sampleData: profile.sampleData,
    designTokens,
    flowchart: { nodes, edges },
    documents,
    currentVersion: 1,
    versions: [
      {
        version: 1,
        createdAt: now,
        note: "Generasi awal 4-Agent Blueprint Pipeline",
        designTokens,
        flowchart: { nodes, edges },
        documents,
      },
    ],
  };

  const validated = BlueprintProjectSchema.parse(draftProject);
  const report = auditBlueprint(validated);

  steps[3] = {
    ...steps[3],
    status: "done",
    note: `Blueprint lolos validasi Zod dengan skor kualitas ${report.score.overall}/100 (WCAG ${report.score.contrastCompliance}%).`,
  };
  onStep([...steps]);

  return { project: validated, usedFallbackNotice };
}

export interface ImproviseProposal {
  target: "prd" | "design" | "flowchart";
  title: string;
  beforeText: string;
  afterText: string;
  nextDesignTokens?: DesignTokens;
  nextFlowchart?: { nodes: FlowNodeItem[]; edges: FlowEdgeItem[] };
}

export function generateSectionImproviseProposal(
  project: BlueprintProject,
  target: "prd" | "design" | "flowchart",
  instruction: string
): ImproviseProposal {
  const cleanInstruction = instruction.trim();

  if (target === "prd") {
    const beforeText = project.documents.prdMd;
    const addition = `\n## 5. Penyempurnaan Interaktif & Edge-Case\n- **Arahan Improvisasi**: ${cleanInstruction}\n- **Keadaan Kosong & Pemulihan Error**: Setiap daftar dan kanvas menampilkan panduan langkah berikutnya saat kosong serta tombol coba ulang saat permintaan gagal.\n- **Navigasi Keyboard & Fokus**: Seluruh kontrol mendukung Tab, Enter, Space, dan Escape untuk menutup dialog serta menampilkan ring fokus kontras tinggi.\n- **Validasi Input**: Setiap formulir divalidasi dengan skema Zod dengan pesan kesalahan spesifik di bawah kolom terkait.\n`;
    const afterText = beforeText.includes("## 5. Penyempurnaan Interaktif")
      ? beforeText.replace(
          /## 5\. Penyempurnaan Interaktif[\s\S]*$/,
          addition.trimStart()
        )
      : beforeText.trimEnd() + "\n" + addition;

    return {
      target: "prd",
      title: `Revisi PRD.md: ${cleanInstruction.slice(0, 48)}`,
      beforeText,
      afterText,
    };
  }

  if (target === "design") {
    const beforeText = project.documents.designMd;
    const editorialTokens = autoFixDesignTokens({
      ...project.designTokens,
      vibe: Array.from(new Set([...project.designTokens.vibe, "Editorial Archival"])),
      fonts: {
        ...project.designTokens.fonts,
        display:
          project.designTokens.fonts.display === "Fraunces"
            ? "Instrument Serif"
            : "Fraunces",
      },
      colors: {
        ...project.designTokens.colors,
        background: "#F9F7F1",
        surface: "#FFFFFF",
        border: "#DDD7CA",
        primary: "#1B4332",
        secondary: "#9A3412",
      },
    });
    const afterText = syncDesignMarkdown(project.projectName, project.industry, editorialTokens);
    return {
      target: "design",
      title: `Penyempurnaan Sistem Desain: ${cleanInstruction.slice(0, 48)}`,
      beforeText,
      afterText,
      nextDesignTokens: editorialTokens,
    };
  }

  // Flowchart improvisation
  const beforeText = project.documents.sitemapMd;
  const existingNodes = [...project.flowchart.nodes];
  const existingEdges = [...project.flowchart.edges];
  const newNodeId = `n${existingNodes.length + 1}`;
  const isPaymentFlow = /bayar|payment|checkout|reservasi|booking/i.test(cleanInstruction);
  const newNode: FlowNodeItem = {
    id: newNodeId,
    type: isPaymentFlow ? "action" : "page",
    label: isPaymentFlow ? "Payment & Order Verification" : "Interactive Detail & Saved State",
    route: isPaymentFlow ? "/checkout/verify" : "/saved",
    components: isPaymentFlow
      ? ["Payment Method Picker", "Order Recap", "Idempotent Submit"]
      : ["Saved List", "Compare Drawer", "Quick Share"],
  };

  const sourceNode =
    existingNodes.find((n) => n.type === "action") ||
    existingNodes[Math.max(0, existingNodes.length - 2)] ||
    existingNodes[0];

  const conversionNode = existingNodes.find((n) => n.type === "conversion");
  const nextNodesRaw = [...existingNodes, newNode];
  const nextEdges = [...existingEdges];

  if (sourceNode) {
    nextEdges.push({
      id: `e-${sourceNode.id}-${newNodeId}`,
      source: sourceNode.id,
      target: newNodeId,
      label: isPaymentFlow ? "Lanjut Verifikasi" : "Simpan Item",
    });
  }
  if (conversionNode && conversionNode.id !== sourceNode?.id) {
    nextEdges.push({
      id: `e-${newNodeId}-${conversionNode.id}`,
      source: newNodeId,
      target: conversionNode.id,
      label: "Selesaikan Alur",
    });
  }

  const nextNodes = layoutFlowElements(nextNodesRaw, nextEdges, "LR");
  const afterText = syncSitemapMarkdown(project.projectName, nextNodes, nextEdges);

  return {
    target: "flowchart",
    title: `Ekspansi Flowchart: ${newNode.label}`,
    beforeText,
    afterText,
    nextFlowchart: { nodes: nextNodes, edges: nextEdges },
  };
}
