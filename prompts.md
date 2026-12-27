# Prompt Eksekusi Bertahap (Outside-In): SpecForge Studio

Jalankan keempat prompt berikut **secara berurutan** di AI IDE Anda (Google Antigravity, Cursor, atau VS Code) setelah seluruh file dari `specforge-studio-blueprint.zip` diekstrak ke folder root proyek.

---

## Tahap 1 — Setup Proyek, Design Tokens & Layout Shell

```text
Inisialisasi proyek Next.js (App Router, TypeScript, Tailwind CSS) bernama "SpecForge Studio" menggunakan pnpm.
1. Baca dan patuhi sepenuhnya file `design.md`, `PRD.md`, `sitemap.md`, dan `GEMINI.md` di root proyek.
2. Pasang dependensi inti: shadcn/ui (Radix UI primitives), lucide-react, zustand, dexie, zod, jszip, framer-motion, react-markdown, remark-gfm, @xyflow/react, @dagrejs/dagre, dan mermaid.
3. Konfigurasikan Google Fonts (`Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`) di `src/app/layout.tsx` serta masukkan seluruh CSS variables Light/Dark dan `--node-*` flowchart tokens dari `design.md` ke `src/app/globals.css`. Jangan gunakan hardcoded hex color di komponen UI aplikasi.
4. Bangun kerangka layout dasar (Top Navbar responsif dengan logo SpecForge Studio, switcher Light/Dark mode, indikator AI Engine Connection, dan tautan navigasi ke Home & Showcase) beserta wrapper halaman yang bersih dan mobile-first.
```

---

## Tahap 2 — Halaman Composer, Showcase & Studio Workspace (Data Dummy)

```text
Ikuti `sitemap.md` dan `design.md` untuk membangun halaman inti dengan data dummy terstruktur di `src/data/demoBlueprints.ts` (minimal 2 proyek demo lengkap: "Dapur Bara Artisan — Website Makanan Interaktif" dan "PulseGrid — SaaS Analytics Minimalis"):
1. Bangun halaman `/` (Idea Composer & Project Hub):
   - Hero editorial ringkas dengan kotak input ide utama, pilihan chip contoh cepat (mis. "Website Makanan Interaktif"), pemilih vibe visual & target tech stack, serta dropzone opsional untuk unggah screenshot referensi warna.
   - Grid "Recent Local Blueprints" yang memuat proyek tersimpan dari IndexedDB beserta proyek demo siap buka.
2. Bangun halaman `/studio/[id]` (Blueprint Architect Workspace):
   - Topbar studio dengan judul proyek editable, badge Blueprint Health Score (0–100), pemilih versi, dan tombol utama "Download ZIP".
   - 4 Tab utama: (1) `PRD.md` (rendered Markdown + mode edit), (2) `Design Playground` (tampilan visual swatch warna, preview tipografi, dan mini UI kit dari `design.md`), (3) `Interactive Flowchart` (placeholder kanvas terstruktur + preview Mermaid `sitemap.md`), dan (4) `Rules & Prompts` (`GEMINI.md`, `.cursorrules`, `CLAUDE.md`, `prompts.md`).
   - Panel kanan "AI Improviser & Audit" (berubah menjadi Sheet/Drawer pada layar < 1024px).
3. Bangun halaman `/showcase` dengan galeri template blueprint yang dapat dikloning ke workspace.
```

---

## Tahap 3 — Interaktivitas Penuh (4-Agent Pipeline, Live Playground, React Flow & Export ZIP)

```text
Tambahkan seluruh logika interaktif inti pada aplikasi SpecForge Studio:
1. **4-Agent Anti-Generic Pipeline (`src/lib/agent/`)**:
   - Implementasikan pipeline 4 langkah (Product Strategist -> Anti-Generic Art Director -> UX & Flowchart Architect -> Quality Auditor) dengan live step trace UI dan validasi skema `zod` + auto-repair JSON.
   - Dukung 3 mode di Connection Drawer: (a) Built-in Demo Mode deterministik yang langsung menghasilkan blueprint kaya (termasuk studi kasus website makanan interaktif dari kata kunci pengguna), (b) Local AI Ollama/LM Studio (`http://localhost:11434/v1`), dan (c) BYOK API Key (Gemini / OpenAI-compatible tersimpan lokal di browser).
2. **Live Design System Playground & WCAG Checker (`src/lib/contrast.ts`)**:
   - Muat Google Fonts pilihan proyek secara dinamis di panel pratinjau.
   - Hitung rasio kontras WCAG 2.1 secara real-time; saat pengguna mengedit warna/font/radius di Playground atau menekan "Auto-Fix Contrast", langsung perbarui teks `design.md` dan CSS Variables.
   - Implementasikan **Screenshot Color Extractor** di halaman `/` menggunakan HTML5 Canvas untuk mengekstrak 5 warna dominan dari screenshot yang diunggah.
3. **Interactive Flowchart Studio (`src/lib/flowchart.ts` + `@xyflow/react`)**:
   - Render `nodes` dan `edges` dengan auto-layout `dagre` dan warna semantik `--node-*` (`entry`, `page`, `action`, `conversion`).
   - Klik node membuka inspector untuk mengedit judul, rute, dan daftar komponen; penambahan/perubahan node otomatis menyinkronkan kode Mermaid di `sitemap.md`. Sertakan ekspor diagram ke SVG/PNG/Mermaid.
4. **Inline AI Improviser, Version History & 1-Click ZIP Export (`src/lib/exportZip.ts`)**:
   - Tambahkan fitur improvisasi per seksi dengan tampilan Before/After Diff sebelum Apply.
   - Simpan otomatis setiap versi proyek ke IndexedDB via Dexie.
   - Tombol "Download ZIP" menghasilkan arsip `.zip` valid berisi `README.md`, `PRD.md`, `design.md`, `sitemap.md`, `GEMINI.md`, `.cursorrules`, `CLAUDE.md`, `prompts.md`, dan `flowchart.mmd`.
```

---

## Tahap 4 — Audit Responsif, Uji Edge-Case & Optimasi Performa

```text
Lakukan audit kualitas akhir pada seluruh rute (`/`, `/studio/[id]`, `/showcase`):
1. Uji responsivitas pada lebar `375px`, `768px`, `1280px`, dan `1440px` menggunakan Chrome/Edge DevTools Device Toolbar (atau Playwright MCP). Pastikan kanvas React Flow, tabel PRD, dan Design Playground tidak mengalami horizontal overflow di mobile serta panel AI Improviser tampil rapi sebagai Drawer.
2. Uji skenario edge-case: koneksi Ollama mati / CORS error (tampilkan panduan jelas & tombol 1-klik Demo Mode), output JSON parsial dari model kecil (uji fallback auto-repair), screenshot berukuran besar, dan proyek tanpa node flowchart.
3. Periksa tab Console & Network agar 100% bersih dari error hidrasi Next.js, warning React, atau broken font request.
4. Pastikan semua animasi Framer Motion menghormati `prefers-reduced-motion`, navigasi keyboard (`Tab`, `focus-visible`) bekerja di seluruh kontrol, kontras Light/Dark mode UI aplikasi >= 4.5:1, dan tidak ada warna hex hardcoded tersisa pada komponen shell aplikasi.
```
