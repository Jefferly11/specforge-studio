import type { BlueprintProject, DesignTokens, FlowEdgeItem, FlowNodeItem } from "@/lib/agent/schema";
import { syncDesignMarkdown } from "@/lib/designDocSync";
import { layoutFlowElements, syncSitemapMarkdown } from "@/lib/flowchart";

function makeRulesAndPrompts(projectName: string, stack: string, tokens: DesignTokens) {
  const geminiMd = `# Project Rules: ${projectName}

- Gunakan ${stack} dengan komponen primitif yang aksesibel (Radix UI / shadcn/ui).
- Rancang seluruh tampilan mobile-first pada viewport 375px, 768px, 1280px, dan 1440px.
- Wajib merujuk CSS variables dari \`design.md\` (\`--background\`, \`--surface\`, \`--primary\`, \`--text-primary\`); hindari hardcoded hex di komponen UI.
- Gunakan tipografi \`${tokens.fonts.display}\` (Display), \`${tokens.fonts.body}\` (Body), dan \`${tokens.fonts.mono}\` (Mono).
- Hormati \`prefers-reduced-motion\`, sediakan \`focus-visible\` yang jelas, dan uji rasio kontras minimal 4.5:1.
`;

  const promptsMd = `# 4-Stage Build Prompts (Outside-In): ${projectName}

## Tahap 1: Setup & Design Tokens
Inisialisasi proyek ${projectName} memakai ${stack}. Daftarkan Google Fonts (${tokens.fonts.display}, ${tokens.fonts.body}, ${tokens.fonts.mono}) dan masukkan seluruh CSS Variables dari \`design.md\` ke \`globals.css\`.

## Tahap 2: Struktur Halaman & Data Dummy
Bangun seluruh rute pada \`sitemap.md\` menggunakan data awal realistis dari \`PRD.md\`. Pastikan navigasi responsif dan setiap tautan memiliki tujuan nyata.

## Tahap 3: Logika Interaktif & State
Implementasikan seluruh fitur prioritas P0 beserta empty state, loading state, dan error state. Validasi setiap input pengguna memakai skema Zod.

## Tahap 4: Audit Responsif, Aksesibilitas & Performa
Uji seluruh alur klik kritis pada lebar 375px, 768px, 1280px, dan 1440px. Verifikasi navigasi keyboard, rasio kontras WCAG AA, dan pastikan console bebas error.
`;

  return {
    geminiMd,
    cursorRules: geminiMd.replace("# Project Rules:", "# Cursor Rules:"),
    claudeMd: geminiMd.replace("# Project Rules:", "# Claude Project Guide:"),
    promptsMd,
  };
}

function buildDemoProject(config: {
  id: string;
  projectName: string;
  userPrompt: string;
  industry: string;
  targetStack: string;
  complexity: "Focused MVP" | "Full Product" | "Interactive Editorial";
  updatedAt: string;
  extractedPalette: string[];
  features: BlueprintProject["features"];
  sampleData: Record<string, unknown>;
  designTokens: DesignTokens;
  nodes: FlowNodeItem[];
  edges: FlowEdgeItem[];
  prdSummary: string;
  prdAudience: string;
}): BlueprintProject {
  const positionedNodes = layoutFlowElements(config.nodes, config.edges, "LR");
  const designMd = syncDesignMarkdown(config.projectName, config.industry, config.designTokens);
  const sitemapMd = syncSitemapMarkdown(config.projectName, positionedNodes, config.edges);
  const rules = makeRulesAndPrompts(config.projectName, config.targetStack, config.designTokens);

  const featureRows = config.features
    .map(
      (f) =>
        `| ${f.id} | **${f.title}** | \`${f.priority}\` | ${f.summary} | ${f.acceptanceCriteria} | \`${f.linkedRoute}\` |`
    )
    .join("\n");

  const prdMd = `# PRD & Spesifikasi Produk: ${config.projectName}

## 1. Ringkasan & Tujuan
- **Brief Pengguna**: ${config.userPrompt}
- **Solusi Produk**: ${config.prdSummary}
- **Target Pengguna**: ${config.prdAudience}
- **Rekomendasi Stack**: ${config.targetStack}

## 2. Daftar Fitur & Prioritas MVP
| ID | Fitur | Prioritas | Deskripsi | Kriteria Penerimaan | Rute |
|----|-------|-----------|-----------|---------------------|------|
${featureRows}

## 3. Contoh Struktur Data Awal
\`\`\`json
${JSON.stringify(config.sampleData, null, 2)}
\`\`\`

## 4. Kebutuhan Non-Fungsional
- **Responsivitas**: Teruji pada 375px, 768px, 1280px, dan 1440px tanpa horizontal overflow.
- **Aksesibilitas**: Kontras WCAG 2.1 AA (>= 4.5:1), navigasi keyboard penuh, dan \`prefers-reduced-motion\`.
- **Keamanan**: Validasi skema input di sisi klien & server, sanitasi output teks, dan bebas API key hardcoded.
`;

  const readmeMd = `# ${config.projectName} Blueprint Package

Paket perencanaan web siap eksekusi yang dihasilkan oleh **SpecForge Studio** untuk industri **${config.industry}**.

## Isi Paket
- \`PRD.md\`: Spesifikasi produk, daftar fitur P0/P1/P2, dan contoh data domain.
- \`design.md\`: Palet warna teraudit WCAG, pasangan Google Fonts, dan CSS Variables.
- \`sitemap.md\` & \`flowchart.mmd\`: Peta rute, skenario klik kritis, dan diagram Mermaid.
- \`GEMINI.md\`, \`.cursorrules\`, \`CLAUDE.md\`: Aturan permanen proyek untuk AI IDE.
- \`prompts.md\`: 4 tahap prompt pembangunan bertahap (Outside-In).
`;

  const documents = {
    readmeMd,
    prdMd,
    designMd,
    sitemapMd,
    ...rules,
  };

  return {
    id: config.id,
    projectName: config.projectName,
    userPrompt: config.userPrompt,
    industry: config.industry,
    targetStack: config.targetStack,
    complexity: config.complexity,
    createdAt: config.updatedAt,
    updatedAt: config.updatedAt,
    isDemo: true,
    extractedPalette: config.extractedPalette,
    features: config.features,
    sampleData: config.sampleData,
    designTokens: config.designTokens,
    flowchart: {
      nodes: positionedNodes,
      edges: config.edges,
    },
    documents,
    currentVersion: 1,
    versions: [
      {
        version: 1,
        createdAt: config.updatedAt,
        note: "Versi awal dari 4-Agent Blueprint Pipeline",
        designTokens: config.designTokens,
        flowchart: {
          nodes: positionedNodes,
          edges: config.edges,
        },
        documents,
      },
    ],
  };
}

export const DEMO_BLUEPRINTS: BlueprintProject[] = [
  buildDemoProject({
    id: "demo-dapur-bara-food",
    projectName: "Dapur Bara Artisan",
    userPrompt:
      "Saya ingin membuat website interaktif untuk brand makanan artisan modern dengan eksplorasi menu, cerita bahan lokal, dan reservasi meja.",
    industry: "Food & Beverage",
    targetStack: "Next.js (App Router) + TypeScript + Tailwind CSS",
    complexity: "Interactive Editorial",
    updatedAt: "2026-12-27T10:30:00.000Z",
    extractedPalette: ["#FCF8F2", "#B43E1B", "#2F5233", "#1F1A17", "#E8DFD1"],
    prdSummary:
      "Website kuliner editorial yang menyatukan eksplorasi hidangan bakaran kayu, penyaringan alergen dan tingkat kepedasan secara langsung, kisah petani rempah lokal, dan alur reservasi meja dengan pra-pesan hidangan.",
    prdAudience:
      "Pecinta kuliner urban usia 24 hingga 45 tahun, rombongan makan malam keluarga, dan wisatawan lokal yang mencari pengalaman dapur terbuka.",
    features: [
      {
        id: "F-01",
        title: "Interactive Sensory Hero & Daily Fire Menu",
        priority: "P0",
        summary:
          "Hero editorial dengan sorotan hidangan panggang harian, jam buka dapur langsung, dan akses cepat ke menu serta reservasi.",
        acceptanceCriteria:
          "Pengunjung dapat membuka pratinjau hidangan harian atau melompat langsung ke formulir reservasi dalam 1 klik.",
        linkedRoute: "/",
      },
      {
        id: "F-02",
        title: "Interactive Menu Explorer & Allergen Filter",
        priority: "P0",
        summary:
          "Eksplorasi kategori menu lengkap dengan filter alergen (kacang, susu, gluten), tingkat kepedasan, serta drawer detail komposisi bahan.",
        acceptanceCriteria:
          "Mengaktifkan kombinasi filter langsung menyaring daftar hidangan secara real-time dan menampilkan empty state ramah jika tidak ada kecocokan.",
        linkedRoute: "/menu",
      },
      {
        id: "F-03",
        title: "Table Reservation & Pre-Order Flow",
        priority: "P0",
        summary:
          "Pemilih tanggal, jumlah tamu, zona duduk (Chef Counter / Courtyard), serta opsi menambahkan hidangan pra-pesan sebelum kedatangan.",
        acceptanceCriteria:
          "Formulir memvalidasi tanggal, jumlah kursi, dan kontak tamu sebelum menerbitkan tiket reservasi.",
        linkedRoute: "/reserve",
      },
      {
        id: "F-04",
        title: "Booking Confirmed & QR Dining Pass",
        priority: "P0",
        summary:
          "Halaman ringkasan konfirmasi reservasi dengan kode QR meja, tombol simpan ke kalender (.ics), dan tautan berbagi WhatsApp.",
        acceptanceCriteria:
          "Menampilkan kode referensi booking unik, detail meja, dan daftar hidangan pra-pesan yang siap ditunjukkan saat datang.",
        linkedRoute: "/reserve/success",
      },
      {
        id: "F-05",
        title: "Local Spice & Farm Provenance Journal",
        priority: "P1",
        summary:
          "Cerita asal bahan baku lokal dari petani cabai, garam laut, dan peternak mitra dengan peta asal daerah.",
        acceptanceCriteria:
          "Setiap kartu bahan menampilkan asal wilayah, musim panen, dan hidangan yang memakainya.",
        linkedRoute: "/",
      },
    ],
    sampleData: {
      restaurant: "Dapur Bara Artisan",
      openHours: "Selasa sampai Minggu, 11:30 - 22:00 WIB",
      signatureDishes: [
        {
          id: "dish-iga-asap",
          name: "Iga Sapi Asap Kayu Rambutan",
          category: "Dari Tungku",
          spiceLevel: 2,
          allergens: ["Kedelai"],
          priceIdr: 185000,
        },
        {
          id: "dish-ikan-bakar",
          name: "Barramundi Bakar Sambal Kecombrang",
          category: "Hasil Laut",
          spiceLevel: 3,
          allergens: ["Ikan"],
          priceIdr: 162000,
        },
      ],
    },
    designTokens: {
      vibe: ["Warm Editorial", "Appetizing", "Tactile"],
      fonts: {
        display: "Fraunces",
        body: "Plus Jakarta Sans",
        mono: "JetBrains Mono",
      },
      radius: { sm: 8, md: 12, lg: 16 },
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
    },
    nodes: [
      {
        id: "n1",
        type: "entry",
        label: "Home & Sensory Hero",
        route: "/",
        components: ["Navbar", "Interactive Dish Hero", "Provenance Story", "Featured Menu"],
      },
      {
        id: "n2",
        type: "page",
        label: "Interactive Menu Explorer",
        route: "/menu",
        components: ["Category Tabs", "Spice & Allergen Filter", "Dish Detail Drawer"],
      },
      {
        id: "n3",
        type: "action",
        label: "Custom Order & Reservation",
        route: "/reserve",
        components: ["Date & Seat Picker", "Pre-Order Dish Selector", "Summary Panel"],
      },
      {
        id: "n4",
        type: "conversion",
        label: "Booking Confirmed & QR Pass",
        route: "/reserve/success",
        components: ["QR Ticket", "Add to Calendar", "WhatsApp Share"],
      },
    ],
    edges: [
      { id: "e1-2", source: "n1", target: "n2", label: "Jelajahi Menu" },
      { id: "e1-3", source: "n1", target: "n3", label: "Pesan Meja Cepat" },
      { id: "e2-3", source: "n2", target: "n3", label: "Tambah ke Reservasi" },
      { id: "e3-4", source: "n3", target: "n4", label: "Konfirmasi Booking" },
    ],
  }),

  buildDemoProject({
    id: "demo-pulsegrid-saas",
    projectName: "PulseGrid Telemetry",
    userPrompt:
      "Bangun dashboard SaaS analytics minimalis untuk tim backend memantau insiden API, latensi p95, dan histori rollback deployment.",
    industry: "SaaS & Developer Tools",
    targetStack: "Next.js (App Router) + TypeScript + Tailwind CSS",
    complexity: "Full Product",
    updatedAt: "2026-12-27T09:15:00.000Z",
    extractedPalette: ["#F5F7FA", "#0F4C81", "#B45309", "#111827", "#D8E0EA"],
    prdSummary:
      "Workspace observabilitas berfokus pada keputusan cepat: menampilkan endpoint yang melanggar batas latensi di urutan teratas, menyaring log berdasarkan status HTTP, dan memicu eskalasi insiden tanpa kebisingan metrik dekoratif.",
    prdAudience:
      "Backend Engineer, Site Reliability Engineer (SRE), dan Tech Lead pada tim produk skala kecil hingga menengah.",
    features: [
      {
        id: "F-01",
        title: "Active Incident Triage Board",
        priority: "P0",
        summary:
          "Daftar insiden aktif yang diurutkan menurut tingkat keparahan dengan tombol klaim penanggung jawab dan tautan trace.",
        acceptanceCriteria:
          "Engineer dapat memfilter berdasarkan layanan, menandai insiden sebagai ditangani, dan melihat state kosong saat seluruh layanan sehat.",
        linkedRoute: "/",
      },
      {
        id: "F-02",
        title: "Endpoint Latency & Error Explorer",
        priority: "P0",
        summary:
          "Tabel endpoint dengan perbandingan latensi p50/p95, kode status dominan, dan drawer inspeksi stack trace.",
        acceptanceCriteria:
          "Pencarian rute menyaring baris secara instan dan keyboard arrow berpindah antar baris endpoint.",
        linkedRoute: "/endpoints",
      },
      {
        id: "F-03",
        title: "Alert Routing & Webhook Rule Editor",
        priority: "P0",
        summary:
          "Formulir konfigurasi ambang batas error rate untuk mengirim peringatan ke Slack atau email tim.",
        acceptanceCriteria:
          "Validasi ambang batas numerik dan pengujian payload webhook sebelum aturan disimpan.",
        linkedRoute: "/alerts/new",
      },
      {
        id: "F-04",
        title: "Postmortem Export & Audit Log",
        priority: "P1",
        summary:
          "Rangkuman kronologi insiden yang bisa diekspor menjadi file Markdown siap lampir ke repositori tim.",
        acceptanceCriteria:
          "Klik Ekspor Markdown mengunduh dokumen kronologi terstruktur tanpa error.",
        linkedRoute: "/incidents/summary",
      },
    ],
    sampleData: {
      workspace: "core-api-production",
      services: [
        { route: "POST /v1/checkout", p95Ms: 412, status5xx: 3, owner: "Tim Billing" },
        { route: "GET /v1/catalog", p95Ms: 84, status5xx: 0, owner: "Tim Storefront" },
      ],
    },
    designTokens: {
      vibe: ["Crisp Technical", "High-Clarity", "Calm Precision"],
      fonts: {
        display: "Space Grotesk",
        body: "IBM Plex Sans",
        mono: "JetBrains Mono",
      },
      radius: { sm: 6, md: 10, lg: 14 },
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
    },
    nodes: [
      {
        id: "n1",
        type: "entry",
        label: "Incident Triage Home",
        route: "/",
        components: ["Service Filter", "Active Incidents List", "Health Summary Strip"],
      },
      {
        id: "n2",
        type: "page",
        label: "Endpoint Explorer",
        route: "/endpoints",
        components: ["Route Search", "p95 Comparison Table", "Trace Inspector"],
      },
      {
        id: "n3",
        type: "action",
        label: "Create Alert Rule",
        route: "/alerts/new",
        components: ["Threshold Form", "Channel Selector", "Test Payload Action"],
      },
      {
        id: "n4",
        type: "conversion",
        label: "Incident Postmortem",
        route: "/incidents/summary",
        components: ["Timeline Builder", "Root Cause Notes", "Export Markdown"],
      },
    ],
    edges: [
      { id: "e1-2", source: "n1", target: "n2", label: "Inspeksi Endpoint" },
      { id: "e2-3", source: "n2", target: "n3", label: "Buat Aturan Alert" },
      { id: "e1-4", source: "n1", target: "n4", label: "Tutup & Buat Postmortem" },
      { id: "e3-4", source: "n3", target: "n4", label: "Catat di Audit Log" },
    ],
  }),

  buildDemoProject({
    id: "demo-karya-arsitektur",
    projectName: "Karya Ruang Atelier",
    userPrompt:
      "Website portofolio interaktif untuk studio arsitektur tropis modern dengan galeri proyek residensial, katalog material lokal, dan jadwal konsultasi.",
    industry: "Portfolio & Creative Studio",
    targetStack: "Astro + React Islands + Tailwind CSS",
    complexity: "Interactive Editorial",
    updatedAt: "2026-12-26T16:40:00.000Z",
    extractedPalette: ["#F6F4EF", "#2D4739", "#9A5B2C", "#1B1B18", "#DDD8CE"],
    prdSummary:
      "Situs portofolio arsitektur yang menonjolkan fotografi ruang tropis, perbandingan denah sebelum dan sesudah renovasi, indeks material bangunan alami, serta formulir konsultasi lahan yang terstruktur.",
    prdAudience:
      "Calon klien pemilik rumah tinggal, pengembang vila butik, dan konsultan properti di Indonesia.",
    features: [
      {
        id: "F-01",
        title: "Spatial Monograph Showcase",
        priority: "P0",
        summary:
          "Halaman pembuka editorial menampilkan proyek pilihan dengan koordinat iklim, luas tapak, dan material dominan.",
        acceptanceCriteria:
          "Pengunjung dapat membuka studi kasus penuh atau langsung memilih kategori proyek (Residensial, Komersial, Renovasi).",
        linkedRoute: "/",
      },
      {
        id: "F-02",
        title: "Project Archive & Floorplan Viewer",
        priority: "P0",
        summary:
          "Katalog proyek dengan filter tahun, tipe tapak, dan saklar tampilan Foto Ruang versus Denah Garis.",
        acceptanceCriteria:
          "Saklar Foto/Denah berganti mulus dengan keyboard dan tetap tajam di layar 375px.",
        linkedRoute: "/projects",
      },
      {
        id: "F-03",
        title: "Design Consultation Brief Form",
        priority: "P0",
        summary:
          "Formulir pengajuan proyek baru meliputi lokasi lahan, estimasi luas bangunan, dan pilihan jadwal diskusi.",
        acceptanceCriteria:
          "Validasi kolom wajib dan ringkasan brief terkirim yang dapat disimpan klien.",
        linkedRoute: "/consult",
      },
      {
        id: "F-04",
        title: "Consultation Scheduled Receipt",
        priority: "P0",
        summary:
          "Halaman konfirmasi jadwal diskusi studio lengkap dengan checklist dokumen tapak yang perlu disiapkan.",
        acceptanceCriteria:
          "Menampilkan tanggal terpilih, ringkasan lokasi, dan tombol salin tautan pertemuan.",
        linkedRoute: "/consult/confirmed",
      },
    ],
    sampleData: {
      studio: "Karya Ruang Atelier",
      city: "Bandung & Bali",
      featuredProject: {
        title: "Rumah Teduh Ciumbuleuit",
        areaSqm: 265,
        materials: ["Kayu Ulin Reklamasi", "Bata Ekspos", "Beton Halus"],
      },
    },
    designTokens: {
      vibe: ["Architectural Editorial", "Natural Material", "Spatial"],
      fonts: {
        display: "Newsreader",
        body: "Plus Jakarta Sans",
        mono: "IBM Plex Mono",
      },
      radius: { sm: 6, md: 10, lg: 14 },
      colors: {
        background: "#F6F4EF",
        surface: "#FFFFFF",
        primary: "#2D4739",
        primaryForeground: "#FFFFFF",
        secondary: "#9A5B2C",
        border: "#DDD8CE",
        textPrimary: "#1B1B18",
        textMuted: "#5A5750",
      },
    },
    nodes: [
      {
        id: "n1",
        type: "entry",
        label: "Atelier Monograph Home",
        route: "/",
        components: ["Editorial Hero", "Featured Residence", "Material Index"],
      },
      {
        id: "n2",
        type: "page",
        label: "Projects & Floorplan Archive",
        route: "/projects",
        components: ["Typology Filter", "Photo/Plan Toggle", "Project Sheet"],
      },
      {
        id: "n3",
        type: "action",
        label: "Consultation Brief",
        route: "/consult",
        components: ["Site Details Form", "Slot Picker", "Budget Scope Selector"],
      },
      {
        id: "n4",
        type: "conversion",
        label: "Session Confirmed",
        route: "/consult/confirmed",
        components: ["Meeting Summary", "Prep Checklist", "Calendar Download"],
      },
    ],
    edges: [
      { id: "e1-2", source: "n1", target: "n2", label: "Buka Arsip Proyek" },
      { id: "e1-3", source: "n1", target: "n3", label: "Ajukan Konsultasi" },
      { id: "e2-3", source: "n2", target: "n3", label: "Diskusikan Proyek Serupa" },
      { id: "e3-4", source: "n3", target: "n4", label: "Jadwalkan Sesi" },
    ],
  }),

  buildDemoProject({
    id: "demo-aksara-edtech",
    projectName: "Aksara Code Lab",
    userPrompt:
      "Platform EdTech interaktif bagi mahasiswa informatika untuk belajar sistem desain, layout CSS responsif, dan tantangan aksesibilitas dengan pratinjau langsung.",
    industry: "EdTech & Interactive Learning",
    targetStack: "Vite + React + TypeScript + Tailwind CSS",
    complexity: "Full Product",
    updatedAt: "2026-12-25T14:20:00.000Z",
    extractedPalette: ["#F8F9F4", "#1E4D2B", "#B84A14", "#171C18", "#DDE3D7"],
    prdSummary:
      "Ruang belajar praktik langsung di mana mahasiswa menyelesaikan tantangan layout responsif dan kontras warna di browser dengan umpan balik pemeriksaan otomatis.",
    prdAudience:
      "Mahasiswa informatika, peserta bootcamp frontend, dan mentor kelas UI engineering.",
    features: [
      {
        id: "F-01",
        title: "Curriculum Track Overview",
        priority: "P0",
        summary:
          "Peta jalur modul belajar dari dasar tipografi web, CSS Grid, hingga audit aksesibilitas WCAG.",
        acceptanceCriteria:
          "Menampilkan status selesai per modul yang tersimpan di penyimpanan lokal browser.",
        linkedRoute: "/",
      },
      {
        id: "F-02",
        title: "Interactive Sandbox Challenge",
        priority: "P0",
        summary:
          "Editor kode layar belah dengan pratinjau viewport 375px/1280px dan pengecekan kriteria otomatis.",
        acceptanceCriteria:
          "Setiap perubahan token CSS langsung memperbarui pratinjau dan daftar cek lolos/gagal.",
        linkedRoute: "/lab/grid-rhythm",
      },
      {
        id: "F-03",
        title: "Peer Rubric Submission",
        priority: "P0",
        summary:
          "Pengumpulan hasil tantangan dilengkapi catatan keputusan desain dan tautan pratinjau.",
        acceptanceCriteria:
          "Validasi bahwa seluruh uji otomatis lulus sebelum tombol kirim diaktifkan.",
        linkedRoute: "/submit",
      },
      {
        id: "F-04",
        title: "Verified Module Certificate",
        priority: "P0",
        summary:
          "Ringkasan kompetensi yang diselesaikan beserta pratinjau proyek akhir untuk portofolio mahasiswa.",
        acceptanceCriteria:
          "Pengguna dapat menyalin ringkasan proyek atau mengunduh paket arsip latihannya.",
        linkedRoute: "/certificate",
      },
    ],
    sampleData: {
      track: "Frontend Systems & Accessibility",
      modules: [
        { slug: "grid-rhythm", title: "Responsive Grid & Spacing Rhythm", durationMin: 35 },
        { slug: "wcag-contrast", title: "Color Contrast & Focus Order", durationMin: 25 },
      ],
    },
    designTokens: {
      vibe: ["Structured Studio", "Readable", "Hands-On"],
      fonts: {
        display: "Bricolage Grotesque",
        body: "Plus Jakarta Sans",
        mono: "JetBrains Mono",
      },
      radius: { sm: 8, md: 12, lg: 16 },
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
    },
    nodes: [
      {
        id: "n1",
        type: "entry",
        label: "Curriculum Hub",
        route: "/",
        components: ["Track Progress Bar", "Module Cards", "Continue Last Lab"],
      },
      {
        id: "n2",
        type: "page",
        label: "Interactive Code Lab",
        route: "/lab/grid-rhythm",
        components: ["Code Editor", "Viewport Switcher", "Automated Checklist"],
      },
      {
        id: "n3",
        type: "action",
        label: "Submit Solution & Notes",
        route: "/submit",
        components: ["Design Notes Input", "Auto-Check Gate", "Submit Action"],
      },
      {
        id: "n4",
        type: "conversion",
        label: "Module Completed",
        route: "/certificate",
        components: ["Skill Summary", "Portfolio Export", "Next Module CTA"],
      },
    ],
    edges: [
      { id: "e1-2", source: "n1", target: "n2", label: "Mulai Tantangan" },
      { id: "e2-3", source: "n2", target: "n3", label: "Lanjut Pengumpulan" },
      { id: "e3-4", source: "n3", target: "n4", label: "Terbitkan Ringkasan" },
    ],
  }),
];
