# PRD & Rencana Fitur: SpecForge Studio

## 1. Ringkasan & Tujuan
- **Masalah yang Diselesaikan**: Saat pengembang, desainer, atau mahasiswa ingin membuat website baru (misalnya website makanan interaktif, SaaS, atau portofolio), menyusun `PRD.md`, sistem desain `design.md` yang konsisten, serta *sitemap/flowchart* dari nol memakan waktu lama. Sebaliknya, meminta AI langsung menulis kode tanpa blueprint terstruktur hampir selalu menghasilkan UI generik ("AI banget"), kontras buruk, dan alur halaman yang membingungkan.
- **Tujuan Utama**: Membangun aplikasi web **AI Web Blueprint & Flowchart Architect** yang hanya dari 1 deskripsi ide singkat (+ opsional screenshot referensi visual) mampu menyusun, memvisualisasikan secara interaktif, menyempurnakan, dan mengekspor paket blueprint web lengkap (`PRD.md`, `design.md`, `sitemap.md`, flowchart visual, project rules, dan prompt bertahap) dalam 1 file `.zip` berkualitas tinggi.
- **Target Pengguna**: Frontend/Full-Stack Developer, UI/UX Designer, mahasiswa informatika, *indie hacker*, dan pengguna AI IDE (Google Antigravity, Cursor, VS Code) yang ingin mempercepat fase perencanaan web tanpa mengorbankan kualitas desain.

## 2. Tech Stack & Environment
- **Framework**: Next.js (App Router) + React + TypeScript
- **Styling & UI**: Tailwind CSS + shadcn/ui (Radix UI) + Lucide Icons
- **Flowchart & Visualisasi**: `@xyflow/react` (interactive node canvas), `@dagrejs/dagre` (auto-layout), `mermaid` (kode & ekspor diagram)
- **Markdown, State & Penyimpanan Lokal**: `react-markdown` + `remark-gfm`, Zustand, Dexie.js (IndexedDB), `zod` (schema validation), `jszip` (export paket ZIP), Framer Motion
- **AI Runtime Engine**: OpenAI-compatible & Gemini REST Client (BYOK tersimpan aman di localStorage), Local AI Bridge (Ollama / LM Studio `localhost`), dan Built-in Demo Mode deterministik
- **Local Environment**: Node.js (LTS), Git, `pnpm`
- **AI IDE & MCP Opsional**: Google Antigravity (live preview), Figma MCP, Playwright MCP (audit responsif & console otomatis), Context7 MCP (dokumentasi framework terbaru)

## 3. Arsitektur 4-Agent Anti-Generic Blueprint Pipeline
Agar blueprint yang dihasilkan selalu tajam, relevan dengan industri (mis. kuliner/makanan, edukasi, fintech), dan bebas tampilan AI generik, sistem menjalankan **4 tahap agen terstruktur** dengan progres transparan (*live trace*):

1. **Agent 1 — Product & Domain Strategist**:
   - Membedah ide singkat pengguna menjadi spesifikasi domain nyata (contoh: ide *"website makanan interaktif"* dipecah menjadi fitur *Interactive Menu Explorer*, *Allergen & Spice Filter*, *Storytelling Bahan Lokal*, *Table Reservation / Quick Order Flow*, prioritas `P0/P1/P2`, dan contoh data dummy realistis).
   - Menentukan rekomendasi *tech stack* tunggal yang paling tepat (Next.js / Astro / Vite) beserta alasannya.
2. **Agent 2 — Anti-Generic Art Director**:
   - Merancang sistem desain spesifik industri berdasarkan psikologi warna dan moodboard referensi (jika ada screenshot diunggah, warna dominan/aksen diekstrak dari kanvas browser).
   - **Guardrail Anti-Generik**: Secara eksplisit melarang kombinasi gradasi ungu-biru default, mewajibkan 100% kode hex konkret (tanpa placeholder), memilih pasangan Google Fonts berkarakter, serta mengunci standar komponen (`shadcn/ui` + `Lucide Icons`).
3. **Agent 3 — UX Architect & Flowchart Builder**:
   - Menyusun `sitemap.md`, daftar rute + komponen tiap halaman, skenario klik kritis, serta struktur JSON `nodes` & `edges` yang valid agar langsung dirender pada kanvas flowchart interaktif (`@xyflow/react`) sekaligus disinkronkan ke sintaks `Mermaid`.
4. **Agent 4 — Quality, Contrast & Consistency Auditor (Self-Refiner)**:
   - Memeriksa output 3 agen sebelumnya secara programatik + AI:
     - Mengecek rasio kontras WCAG 2.1 (`>= 4.5:1`) antara teks dan latar di `design.md`.
     - Memastikan setiap fitur `P0` di `PRD.md` memiliki halaman/langkah yang terhubung di flowchart `sitemap.md`.
     - Menghitung **Blueprint Quality Score (0–100)** dan secara otomatis memperbaiki ketidaksesuaian sebelum ditampilkan ke pengguna.

## 4. Daftar Fitur & Prioritas MVP (Termasuk Fitur Improvisasi)
| ID | Fitur | Prioritas | Deskripsi Singkat | Kriteria Penerimaan |
|----|-------|-----------|-------------------|---------------------|
| F-01 | **Smart Idea Brief & Industry Preset Composer** | P0 (MVP) | Form input ide web bebas (mis. *"website makanan interaktif"*) lengkap dengan pilihan *vibe* visual, target stack (Next.js/Astro/Vite), tingkat kompleksitas, dan tombol 1-klik contoh ide populer. | User cukup mengetik 1 kalimat dan menekan Generate; validasi mencegah input kosong dan menampilkan estimasi output yang akan dibuat. |
| F-02 | **4-Agent Blueprint Generator & Live Trace** | P0 (MVP) | Menjalankan pipeline 4 agen (Strategist -> Art Director -> Flowchart Architect -> Auditor) dengan tampilan progres real-time dan output tervalidasi `zod` untuk `PRD.md`, `design.md`, `sitemap.md`, Rules, dan `prompts.md`. | Output selalu terstruktur valid tanpa placeholder kosong; mendukung BYOK API, Local Ollama/LM Studio, dan Demo Mode instan tanpa API key. |
| F-03 | **Live Design System Playground & WCAG Checker** | P0 (MVP) | Mengubah isi `design.md` menjadi pratinjau visual interaktif: swatch warna + badge rasio kontras WCAG AA/AAA, pratinjau Google Fonts asli, dan *mini UI kit preview* (Hero, Card, Button, Input). | Mengubah warna atau font di Playground langsung memperbarui teks `design.md`, blok CSS Variables, dan status lolos/gagal kontras secara real-time. |
| F-04 | **Interactive Flowchart & Sitemap Studio** | P0 (MVP) | Kanvas diagram interaktif berbasis `@xyflow/react` dengan *zoom/pan*, *auto-layout*, kode warna per jenis node (*Entry, Page, Action, Conversion*), dan sinkronisasi dua arah dengan kode Mermaid `sitemap.md`. | Klik node menampilkan detail rute & komponen; user dapat menambah/menggeser node, berpindah tampilan *Sitemap* vs *User Flow*, dan mengekspor diagram ke SVG/PNG/Mermaid. |
| F-05 | **1-Click Complete Blueprint ZIP Export** | P0 (MVP) | Mengemas seluruh dokumen (`README.md`, `PRD.md`, `design.md`, `sitemap.md`, `GEMINI.md`, `.cursorrules`, `CLAUDE.md`, `prompts.md`, plus `flowchart.mmd`) menjadi 1 arsip `.zip` siap pakai via `JSZip`. | Klik "Download ZIP" menghasilkan arsip valid < 1 detik dengan seluruh perubahan terbaru dari editor & Playground tersimpan di dalamnya. |
| F-06 | **Inline Section Improviser (AI Refine + Diff)** | P1 | Tombol improvisasi per dokumen/seksi (mis. *"Pertajam fitur interaktif"*, *"Buat palet lebih editorial"*, *"Tambahkan alur reservasi & pembayaran"*) dengan tampilan perbandingan *Before/After Diff*. | Revisi hanya mengubah bagian relevan; user dapat menerima (*Apply*) atau membatalkan (*Discard*) perubahan dengan aman. |
| F-07 | **Screenshot Moodboard & Color Extractor** | P1 | Area unggah 1–3 screenshot referensi UI (Dribbble/Awwwards/Mobbin) yang otomatis mengekstrak 5 warna dominan/aksen di sisi klien untuk memandu Art Director Agent. | Mengunggah gambar `.png/.jpg/.webp` langsung menampilkan palet hex terdeteksi yang bisa dikunci ke dalam prompt generasi desain. |
| F-08 | **Blueprint Health Audit & Anti-Generic Score** | P1 | Panel skor otomatis (0–100) yang menilai 4 aspek: Spesifisitas PRD, Kepatuhan Kontras WCAG, Kelengkapan Flowchart, dan Skor Anti-Generik, lengkap dengan tombol *"Auto-Fix Issue"*. | Menampilkan daftar pengecekan hijau/kuning/merah secara transparan dan langsung memperbaiki warna yang gagal kontras saat klik Auto-Fix. |
| F-09 | **Local Project Library & Version History** | P1 | Penyimpanan otomatis seluruh proyek blueprint di IndexedDB (`Dexie.js`), pencarian proyek, duplikasi, serta riwayat versi (`v1`, `v2`, `v3`) agar bebas bereksperimen. | Refresh halaman tidak menghilangkan proyek; user dapat memulihkan versi blueprint sebelumnya dalam 1 klik. |
| F-10 | **AI Runtime & Model Connection Drawer** | P1 | Pengaturan penyedia AI: Demo Mode (tanpa setup), Local AI (Ollama/LM Studio URL & pilih model), atau BYOK (Gemini/OpenAI API key lokal di browser). | Status koneksi tampil jelas (*Demo / Local Connected / Cloud Ready*) beserta panduan singkat jika koneksi lokal terblokir CORS. |
| F-11 | **Side-by-Side Split Preview (Markdown vs Visual)** | P2 | Mode layar belah yang menampilkan kode Markdown mentah di kiri dan hasil visual (*Design Playground* / *Flowchart* / *Rendered PRD*) di kanan. | Perubahan teks Markdown langsung terpantul di panel kanan tanpa jeda mengganggu. |

## 5. Kebutuhan Data Dummy Awal (`src/data/demoBlueprints.ts`)
Aplikasi wajib menyediakan minimal **2 blueprint demo lengkap** saat pertama kali dibuka agar pengunjung portofolio langsung dapat mencoba seluruh fitur (termasuk studi kasus **Website Makanan Interaktif**):

```json
{
  "id": "demo-dapur-bara-food",
  "projectName": "Dapur Bara Artisan",
  "userPrompt": "Saya ingin membuat website interaktif untuk brand makanan artisan modern dengan eksplorasi menu, cerita bahan lokal, dan reservasi meja.",
  "industry": "Food & Beverage",
  "recommendedStack": "Next.js (App Router) + TypeScript + Tailwind CSS + Framer Motion",
  "qualityScore": {
    "overall": 94,
    "prdSpecificity": 95,
    "contrastCompliance": 100,
    "flowCompleteness": 92,
    "antiGeneric": 90
  },
  "designTokens": {
    "vibe": ["Warm Editorial", "Appetizing", "Tactile"],
    "fonts": {
      "display": "Fraunces",
      "body": "Plus Jakarta Sans",
      "mono": "JetBrains Mono"
    },
    "colors": {
      "background": "#FCF8F2",
      "surface": "#FFFFFF",
      "primary": "#B43E1B",
      "primaryForeground": "#FFFFFF",
      "secondary": "#2F5233",
      "border": "#E8DFD1",
      "textPrimary": "#1F1A17",
      "textMuted": "#635850"
    }
  },
  "flowchart": {
    "nodes": [
      { "id": "n1", "type": "entry", "label": "Home & Sensory Hero", "route": "/", "components": ["Navbar", "Interactive Dish Hero", "Story Scroll", "Featured Menu"] },
      { "id": "n2", "type": "page", "label": "Interactive Menu Explorer", "route": "/menu", "components": ["Category Tabs", "Spice/Allergen Filter", "Dish Detail Drawer"] },
      { "id": "n3", "type": "action", "label": "Custom Order / Reservation", "route": "/reserve", "components": ["Date & Seat Picker", "Pre-Order Dish Selector", "Summary Panel"] },
      { "id": "n4", "type": "conversion", "label": "Booking Confirmed & QR Pass", "route": "/reserve/success", "components": ["QR Ticket", "Add to Calendar", "WhatsApp Share"] }
    ],
    "edges": [
      { "id": "e1-2", "source": "n1", "target": "n2", "label": "Jelajahi Menu" },
      { "id": "e1-3", "source": "n1", "target": "n3", "label": "Pesan Meja Cepat" },
      { "id": "e2-3", "source": "n2", "target": "n3", "label": "Tambah ke Reservasi" },
      { "id": "e3-4", "source": "n3", "target": "n4", "label": "Konfirmasi Booking" }
    ]
  }
}
```

## 6. Non-Functional Requirements
- **Responsif Mobile-First**: Teruji penuh pada lebar viewport `375px`, `768px`, `1280px`, dan `1440px`. Pada layar kecil, kanvas flowchart menyediakan tombol zoom/fit-view yang mudah dijangkau jari dan panel properti beralih ke *bottom sheet*.
- **Aksesibilitas (WCAG AA)**: Landmark semantik (`<header>`, `<nav>`, `<main>`, `<aside>`), seluruh tombol ikon memiliki `aria-label`, navigasi keyboard penuh (`focus-visible`), dan rasio kontras teks UI aplikasi `>= 4.5:1`.
- **Performa & Keamanan Privasi**: Seluruh API key BYOK dan riwayat proyek hanya disimpan di sisi klien (`localStorage` / `IndexedDB`), tidak pernah dikirim ke server pihak ketiga selain endpoint AI yang dipilih pengguna. Animasi hanya menggunakan properti *compositor-only* (`transform`, `opacity`) dan menghormati `prefers-reduced-motion`.
