# Project Rules: SpecForge Studio

- Selalu gunakan **Tailwind CSS** dan komponen **shadcn/ui (Radix UI)** sebelum membangun komponen primitif baru dari nol.
- Rancang seluruh halaman, kanvas flowchart, dan panel inspector dengan pendekatan **mobile-first**; pada layar `< 1024px`, panel kontrol & inspector wajib beralih menjadi *tab* atau *bottom sheet/drawer* yang nyaman.
- **Dilarang menggunakan hardcoded color** (seperti `bg-[#...]` atau `text-blue-600`) di dalam komponen UI aplikasi; selalu rujuk variabel CSS dan token tema dari `design.md` dan `globals.css`. *(Pengecualian hanya untuk rendering pratinjau dinamis token warna milik proyek yang sedang digenerate pengguna di Live Design Playground).*
- Gunakan **Lucide Icons** secara konsisten (`strokeWidth={1.75}`, ukuran `16px` inline, `18px–20px` tombol); simpan gambar di `public/images/`, logo/pola drafting grid di `public/svg/`, dan favicon di `public/icons/`.
- Ikuti tipografi Google Fonts (`Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`) dan skala spacing/radius yang sudah dikunci di `design.md`.
- Pisahkan kode secara modular:
  - `src/data/` untuk proyek demo (termasuk contoh *Website Makanan Interaktif*) dan katalog preset industri.
  - `src/lib/agent/` untuk *4-Agent Anti-Generic Blueprint Pipeline*, skema validasi `zod`, dan mekanisme *auto-repair JSON*.
  - `src/lib/contrast.ts` untuk kalkulator rasio kontras WCAG 2.1 AA/AAA otomatis.
  - `src/lib/flowchart.ts` untuk konversi dua arah antara graph `@xyflow/react` dan sintaks `Mermaid`.
  - `src/lib/exportZip.ts` untuk pembungkusan `JSZip` satu klik.
  - `src/components/` untuk komponen UI yang dapat dipakai ulang.
- Wajib dukung **3 mode AI Runtime** (BYOK Cloud API, Local AI Ollama/LM Studio, dan Demo Mode deterministik) agar aplikasi selalu dapat diuji penuh tanpa error meski tanpa API key atau server lokal.
- Hormati `prefers-reduced-motion` untuk semua animasi transisi dan interaksi node flowchart.
- Jaga HTML semantik (`<header>`, `<main>`, `<aside>`, `<nav>`), kontras teks >= 4.5:1, navigasi keyboard (`focus-visible`), serta `alt` pada gambar.
- Setelah selesai membangun tiap tahap UI besar, uji tampilan pada lebar `375px`, `768px`, `1280px`, dan `1440px` via Chrome/Edge DevTools (atau Playwright MCP) serta pastikan tab Console dan Network bersih dari error.
