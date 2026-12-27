# Design System & Visual Direction: SpecForge Studio

## 1. Visual Direction & Moodboard Summary
- **Vibe Utama**: Architectural Blueprint Editorial, Crisp, Precision-Crafted.
- **Karakter Layout**: Terinspirasi dari meja gambar arsitek modern yang berpadu dengan kerapian aplikasi *developer tools*. Menggunakan latar kertas hangat halus (`#F7F6F2`) dengan pola *subtle drafting dot-grid* khusus di area kanvas flowchart, permukaan kartu putih bersih dengan border *hairline* 1px (`#DFDBD0`), serta tata letak workspace berstruktur jelas (*Top Utility Bar* + *Document/View Tabs* + *Main Interactive Stage* + *Right AI Improviser & Audit Panel*).
- **Anti-Pattern yang Dihindari**:
  - Hindari tema gelap biru-ungu neon generik dengan efek *glow* berlebihan ala generator AI biasa.
  - Hindari dinding teks Markdown polos tanpa pratinjau visual nyata (warna, font, dan diagram wajib tampil hidup).
  - Hindari bayangan (*drop shadow*) tebal berlapis-lapis; bangun hierarki lewat perbedaan tonal permukaan, border tipis tajam, dan tipografi berkarakter.
- **Referensi**: Perpaduan presisi tata letak *Linear*, keterbacaan dokumentasi *Stripe Docs*, dan fleksibilitas kanvas *FigJam / Excalidraw*.

## 2. Palet Warna & Token Semantik
| Token | Peran | Hex (Light — Default) | Hex (Dark — Opsional) |
|-------|-------|-----------------------|-----------------------|
| `--primary` | CTA utama (*Generate Blueprint*, *Download ZIP*), tab aktif | `#1D4ED8` | `#60A5FA` |
| `--primary-foreground` | Teks di atas primary | `#FFFFFF` | `#0F172A` |
| `--secondary` | Aksen improvisasi AI, penanda *edge* flowchart aktif | `#C2410C` | `#FB923C` |
| `--secondary-foreground` | Teks di atas secondary | `#FFFFFF` | `#111214` |
| `--background` | Latar utama halaman (*Architectural Paper*) | `#F7F6F2` | `#111214` |
| `--surface` | Kartu dokumen, panel, modal, node flowchart | `#FFFFFF` | `#191B1F` |
| `--surface-subtle` | Area toolbar, *code block*, input sekunder, track tab | `#EFECE4` | `#23262C` |
| `--border` | Garis pemisah tipis 1px (*hairline*) | `#DFDBD0` | `#2E323A` |
| `--text-primary` | Heading, isi utama, label penting | `#141413` | `#F3F4F6` |
| `--text-muted` | Deskripsi sekunder, metadata, placeholder | `#52524E` | `#9CA3AF` |
| `--success` / `--warning` / `--danger` | Status audit WCAG & kualitas (*Pass / Warn / Fail*) | `#15803D` / `#B45309` / `#BE123C` | `#4ADE80` / `#FBBF24` / `#FB7185` |

### Token Warna Node Flowchart (Semantic Diagram Coding)
| Tipe Node | Latar Node (Light) | Border / Accent | Teks Label |
|-----------|--------------------|-----------------|------------|
| `--node-entry` (Landing / Entry) | `#DBEAFE` | `#2563EB` | `#1E3A8A` |
| `--node-page` (Core Page / View) | `#FEF3C7` | `#D97706` | `#78350F` |
| `--node-action` (Interactive Flow / Form) | `#DCFCE7` | `#16A34A` | `#14532D` |
| `--node-conversion` (Success / Output) | `#FFEDD5` | `#EA580C` | `#9A3412` |

> Aturan Kontras: Seluruh pasangan warna utama di atas lolos rasio kontras WCAG 2.1 AA minimum 4.5:1 (`#FFFFFF` di atas `#1D4ED8` = ~6.7:1; `#FFFFFF` di atas `#C2410C` = ~5.2:1; `#141413` di atas `#F7F6F2` = ~17.1:1; `#52524E` di atas `#F7F6F2` = ~7.1:1).

## 3. Tipografi (Google Fonts)
- **Heading / Display Font**: `Space Grotesk` (weight: 600, 700) — geometris, arsitektural, dan tajam.
- **Body Font**: `Plus Jakarta Sans` (weight: 400, 500, 600) — sangat nyaman dibaca untuk spesifikasi PRD berbahasa Indonesia maupun Inggris.
- **Mono Font**: `JetBrains Mono` (weight: 400, 500) — digunakan pada kode hex warna, variabel CSS, rute (`/menu`), kode Mermaid, dan skor audit.

| Level | Ukuran (Desktop / Mobile) | Line Height | Weight | Tracking |
|-------|---------------------------|-------------|--------|----------|
| Display / Hero | `48px / 32px` | `1.1` | `700` | `-0.03em` |
| H1 (Workspace Title) | `28px / 22px` | `1.2` | `700` | `-0.02em` |
| H2 (Section / Tab Header) | `20px / 18px` | `1.3` | `600` | `-0.015em` |
| H3 (Card / Node Title) | `16px / 15px` | `1.35` | `600` | `-0.01em` |
| Body (Docs & Editor) | `16px / 15px` | `1.65` | `400` | `0` |
| Small / Label | `13px / 12px` | `1.4` | `500` | `0.01em` |
| Mono (Hex/Route/Code) | `13px / 12px` | `1.45` | `500` | `0` |

## 4. Spacing, Border Radius & Elevation
- **Basis Grid Spacing**: `4px` (`8, 12, 16, 24, 32, 48, 64, 96px`).
- **Container Max Width**: `max-w-7xl` (`1280px`) untuk halaman Landing & Library (`px-4 sm:px-6 lg:px-8`); `max-w-[1600px]` (full fluid workspace) untuk halaman Blueprint Studio.
- **Border Radius**:
  - Tombol, input, tab, *code chip*: `8px` (`rounded-lg`)
  - Kartu PRD, swatch desain, node flowchart: `12px` (`rounded-xl`)
  - Modal, drawer, composer box utama: `16px` (`rounded-2xl`)
  - Badge status WCAG & pill skor: `9999px` (`rounded-full`)
- **Elevation / Shadow**:
  - Kartu & panel standar: Flat dengan `1px solid var(--border)` tanpa shadow berat.
  - Node flowchart aktif / kartu melayang: `0 10px 28px -10px rgba(20, 20, 19, 0.14)` + ring 2px `var(--primary)`.

## 5. Komponen UI, Ikon & Struktur Aset
- **Basis Komponen**: Tailwind CSS + **shadcn/ui** (Radix UI primitives: `Tabs`, `Dialog`, `Sheet`, `Select`, `Tooltip`, `Switch`, `Accordion`, `ScrollArea`, `Badge`, `Toast`).
- **Library Ikon**: **Lucide Icons** (`strokeWidth={1.75}`, ukuran `16px` untuk badge/inline, `18px–20px` untuk tombol & navigasi).
- **Folder Aset Proyek**:
  - `public/images/` (pratinjau studi kasus contoh seperti thumbnail *Dapur Bara Artisan* `.webp`)
  - `public/svg/` (logo *wordmark* SpecForge Studio, pola drafting grid)
  - `public/icons/` (favicon, apple-touch-icon)

## 6. CSS Variables Siap Pakai (`src/app/globals.css`)
```css
:root {
  --background: #F7F6F2;
  --surface: #FFFFFF;
  --surface-subtle: #EFECE4;
  --border: #DFDBD0;
  --primary: #1D4ED8;
  --primary-foreground: #FFFFFF;
  --secondary: #C2410C;
  --secondary-foreground: #FFFFFF;
  --text-primary: #141413;
  --text-muted: #52524E;

  --success: #15803D;
  --warning: #B45309;
  --danger: #BE123C;

  --node-entry-bg: #DBEAFE;
  --node-entry-border: #2563EB;
  --node-entry-text: #1E3A8A;

  --node-page-bg: #FEF3C7;
  --node-page-border: #D97706;
  --node-page-text: #78350F;

  --node-action-bg: #DCFCE7;
  --node-action-border: #16A34A;
  --node-action-text: #14532D;

  --node-conversion-bg: #FFEDD5;
  --node-conversion-border: #EA580C;
  --node-conversion-text: #9A3412;

  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
}

.dark {
  --background: #111214;
  --surface: #191B1F;
  --surface-subtle: #23262C;
  --border: #2E323A;
  --primary: #60A5FA;
  --primary-foreground: #0F172A;
  --secondary: #FB923C;
  --secondary-foreground: #111214;
  --text-primary: #F3F4F6;
  --text-muted: #9CA3AF;

  --success: #4ADE80;
  --warning: #FBBF24;
  --danger: #FB7185;
}
```
