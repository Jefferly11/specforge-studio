# Sitemap & User Flow: SpecForge Studio

## 1. Daftar Halaman (Routes)
| Route | Nama Halaman | Tujuan | Komponen Utama |
|-------|--------------|--------|----------------|
| `/` | Idea Composer & Project Hub | Pintu masuk utama: tulis ide website (mis. *website makanan interaktif*), unggah opsional screenshot referensi warna, pilih stack/vibe, atau buka proyek demo & tersimpan. | Navbar, Editorial Hero + Idea Composer Box, Moodboard Color Extractor Dropzone, Quick Example Chips, Recent Blueprints Grid |
| `/studio/[id]` | Blueprint Architect Workspace | Ruang kerja utama 4-tab terintegrasi: **PRD.md**, **Design System Playground (`design.md`)**, **Interactive Flowchart (`sitemap.md`)**, dan **Rules & Prompts** + panel kanan *AI Improviser & Health Audit* + tombol *Download ZIP*. | Studio Topbar, 4-Agent Live Trace Banner, Tab Switcher, Live Design Token Tweaker, React Flow Canvas + Mermaid Sync, AI Improviser Panel, Export ZIP Modal |
| `/showcase` | Curated Blueprint Templates | Galeri contoh blueprint siap kloning dari berbagai industri (*Website Makanan Interaktif*, *SaaS Dashboard*, *Portfolio Interaktif*, *EdTech*). | Category Filter Bar, Blueprint Preview Cards (dengan palet warna & mini flowchart), "Clone & Customize" CTA |

## 2. User Flow Utama
```mermaid
flowchart TD
  A[Home: Idea Composer /] --> B[Tulis Ide Web + Opsional Upload Screenshot Referensi]
  B --> C[Pilih Vibe Visual, Tech Stack & Mode AI]
  C --> D[Klik Generate Blueprint]
  D --> E[4-Agent Pipeline: Strategist -> Art Director -> Flowchart -> Auditor]
  E --> F[Masuk Blueprint Studio /studio/id]
  F --> G1[Tab PRD.md: Cek Fitur MVP & Data Dummy]
  F --> G2[Tab Design Playground: Cek WCAG, Tweak Warna & Font Live]
  F --> G3[Tab Interactive Flowchart: Zoom, Edit Node & Sync Mermaid]
  F --> G4[Tab Rules & Prompts: GEMINI.md + 4-Stage Prompts]
  G1 & G2 & G3 & G4 --> H{Perlu Improvisasi?}
  H -->|Ya| I[Inline AI Improviser + Before/After Diff]
  I --> F
  H -->|Sudah Mantap| J[Klik Download Blueprint ZIP]
  J --> K[Ekstrak & Eksekusi di AI IDE]
```

## 3. Skenario Klik Kritis
1. **Dari 1 Ide ke Paket ZIP Siap Pakai**: Di halaman `/` -> klik contoh cepat *"Website Makanan Interaktif"* (atau ketik ide sendiri) -> klik **Generate Blueprint** -> amati *4-Agent Live Trace* selesai -> periksa skor kualitas di Studio `/studio/[id]` -> klik **Download ZIP** -> verifikasi arsip berisi 8 file lengkap.
2. **Tweak Warna Live & Audit Kontras Otomatis**: Di tab **Design Playground** -> ubah warna `--primary` menjadi warna terang yang gagal kontras -> amati badge WCAG otomatis berubah menjadi merah (`Fail < 4.5:1`) -> klik tombol **Auto-Fix Contrast** -> warna disesuaikan otomatis menjadi lolos AA dan kode CSS di `design.md` langsung terbarui.
3. **Edit Flowchart Interaktif & Sinkron Mermaid**: Di tab **Interactive Flowchart** -> klik node *"Interactive Menu Explorer"* -> tambahkan komponen *"Nutrition Calculator"* di panel inspector -> tambah node baru *"Loyalty Club"* dan tarik garis koneksi -> pindah ke tampilan kode `sitemap.md` dan pastikan sintaks Mermaid ikut terbarui secara otomatis.
