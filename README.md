# SpecForge Studio — AI Web Blueprint, PRD, Design System & Flowchart Architect

Paket blueprint lengkap dan anti-generik untuk membangun **SpecForge Studio** (*nama kerja sementara, dapat diganti*): aplikasi web yang mengubah 1 kalimat ide (misalnya *"Website interaktif untuk brand makanan artisan"*) menjadi paket perencanaan web siap eksekusi berisi **`PRD.md`**, **`design.md`**, **`sitemap.md` + Flowchart Interaktif**, **AI IDE Rules**, **4-Stage Build Prompts**, dan **Export ZIP 1-Klik**.

## Kenapa Proyek Ini Kuat untuk Portofolio?
1. **Bukan sekadar wrapper chat AI**: Menjalankan **4-Agent Anti-Generic Blueprint Pipeline** (*Product Strategist -> Anti-Generic Art Director -> UX & Flowchart Architect -> Quality & Contrast Auditor*) agar output tidak pernah dangkal atau berwarna gradasi ungu-biru generik.
2. **Visual & Interaktif**: Hasil `design.md` langsung tampil sebagai **Live Design System Playground** (swatch warna + WCAG contrast checker + preview font Google Fonts + mini UI preview yang bisa diedit langsung), dan `sitemap.md` tampil sebagai **Interactive Flowchart Canvas** (`@xyflow/react` + sinkronisasi Mermaid).
3. **Siap Pakai untuk Workflow Developer Modern**: Menghasilkan paket `.zip` siap ekstrak ke Google Antigravity, Cursor, atau VS Code.

## Isi Paket Blueprint (`specforge-studio-blueprint.zip`)

| File | Deskripsi |
|------|-----------|
| `PRD.md` | Spesifikasi produk lengkap, arsitektur 4-Agent Pipeline, daftar fitur MVP (P0/P1/P2) & fitur improvisasi, contoh data dummy (*Website Makanan Interaktif*), serta syarat non-fungsional. |
| `design.md` | Sistem desain *Architectural Blueprint Editorial*, palet Light/Dark, token warna node flowchart, skala tipografi Google Fonts, spacing/radius, dan CSS variables siap pakai. |
| `sitemap.md` | Daftar rute halaman, diagram alur pengguna (*Mermaid*), dan skenario klik kritis. |
| `GEMINI.md` | Aturan permanen proyek untuk Google Antigravity / Gemini. |
| `.cursorrules` | Aturan permanen proyek untuk Cursor. |
| `CLAUDE.md` | Aturan permanen proyek untuk Claude Code / AI IDE lainnya. |
| `prompts.md` | 4 prompt eksekusi bertahap (*Outside-In*) siap salin dari setup hingga audit responsif. |

## Rekomendasi Tech Stack
- **Framework**: Next.js (App Router) + React + TypeScript
- **Styling & UI**: Tailwind CSS + shadcn/ui (Radix UI) + Lucide Icons
- **Flowchart & Diagram**: `@xyflow/react` + `dagre` (auto-layout) + `mermaid`
- **State, Validasi & Export**: Zustand + Dexie.js (IndexedDB) + Zod + JSZip + Framer Motion
- **AI Engine**: BYOK (Gemini / OpenAI-compatible API) + Local AI (Ollama / LM Studio) + Deterministic Interactive Demo Mode

## Cara Memulai
1. Ekstrak seluruh file ZIP ini ke folder root proyek Next.js Anda.
2. Buka folder di AI IDE (Google Antigravity / Cursor) agar aturan proyek terbaca otomatis.
3. Buka `prompts.md`, lalu jalankan **Tahap 1 sampai Tahap 4 secara berurutan**.
