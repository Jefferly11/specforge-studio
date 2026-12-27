export interface IdeaPreset {
  id: string;
  label: string;
  industry: string;
  prompt: string;
  vibe: string[];
  stack: string;
  complexity: "Focused MVP" | "Full Product" | "Interactive Editorial";
}

export const IDEA_PRESETS: IdeaPreset[] = [
  {
    id: "food-artisan",
    label: "Website Makanan Interaktif",
    industry: "Food & Beverage",
    prompt:
      "Saya ingin membuat website interaktif untuk brand makanan artisan modern dengan eksplorasi menu, filter level pedas dan alergen, cerita bahan lokal, serta reservasi meja cepat.",
    vibe: ["Warm Editorial", "Appetizing", "Tactile"],
    stack: "Next.js (App Router) + TypeScript + Tailwind CSS",
    complexity: "Interactive Editorial",
  },
  {
    id: "saas-telemetry",
    label: "SaaS Analytics Minimalis",
    industry: "SaaS & Developer Tools",
    prompt:
      "Bangun aplikasi dashboard observability SaaS untuk memantau error API, latensi endpoint, dan alert insiden tim engineering dengan tampilan presisi dan hemat distraksi.",
    vibe: ["Crisp Technical", "High-Density", "Monochrome Accent"],
    stack: "Next.js (App Router) + TypeScript + Tailwind CSS",
    complexity: "Full Product",
  },
  {
    id: "architecture-studio",
    label: "Portofolio Studio Arsitektur",
    industry: "Portfolio & Creative Studio",
    prompt:
      "Website portofolio interaktif untuk studio arsitektur tropis yang menampilkan galeri proyek residensial, denah interaktif, material kayu dan beton, serta formulir konsultasi desain.",
    vibe: ["Architectural Editorial", "Spatial", "Calm"],
    stack: "Astro + React Islands + Tailwind CSS",
    complexity: "Interactive Editorial",
  },
  {
    id: "edtech-lab",
    label: "Platform EdTech Frontend Lab",
    industry: "EdTech & Interactive Learning",
    prompt:
      "Platform belajar interaktif untuk mahasiswa informatika berlatih desain sistem, layout CSS responsif, dan tantangan kode langsung dengan pelacakan progres mingguan.",
    vibe: ["Structured Studio", "Clear", "Playful Precision"],
    stack: "Vite + React + TypeScript + Tailwind CSS",
    complexity: "Full Product",
  },
];

export const VIBE_OPTIONS = [
  "Architectural Editorial",
  "Warm Editorial",
  "Crisp Technical",
  "Tactile & Sensory",
  "Minimalist Precision",
  "Playful Studio",
];

export const STACK_OPTIONS = [
  "Next.js (App Router) + TypeScript + Tailwind CSS",
  "Astro + React Islands + Tailwind CSS",
  "Vite + React + TypeScript + Tailwind CSS",
];

export const COMPLEXITY_OPTIONS: ("Focused MVP" | "Full Product" | "Interactive Editorial")[] = [
  "Focused MVP",
  "Full Product",
  "Interactive Editorial",
];

export const GOOGLE_FONT_CHOICES = {
  display: [
    "Space Grotesk",
    "Fraunces",
    "Instrument Serif",
    "Syne",
    "Bricolage Grotesque",
    "Newsreader",
    "Plus Jakarta Sans",
  ],
  body: [
    "Plus Jakarta Sans",
    "DM Sans",
    "IBM Plex Sans",
    "Source Sans 3",
    "Manrope",
    "Public Sans",
  ],
  mono: [
    "JetBrains Mono",
    "IBM Plex Mono",
    "Fira Code",
    "Space Mono",
  ],
};

export interface ImproviseAction {
  id: string;
  label: string;
  target: "prd" | "design" | "flowchart";
  instruction: string;
}

export const QUICK_IMPROVISE_ACTIONS: ImproviseAction[] = [
  {
    id: "sharpen-interactive",
    label: "Pertajam fitur interaktif di PRD",
    target: "prd",
    instruction:
      "Tambahkan spesifikasi interaksi mikro, filter real-time, dan kriteria aksesibilitas keyboard yang terukur pada PRD.md.",
  },
  {
    id: "editorial-palette",
    label: "Buat palet lebih editorial",
    target: "design",
    instruction:
      "Perhalus kontras tonal dengan kertas arsip hangat, tipografi serif/sans berkarakter, dan pastikan seluruh rasio WCAG >= 4.5:1.",
  },
  {
    id: "add-booking-flow",
    label: "Tambahkan alur reservasi & pembayaran",
    target: "flowchart",
    instruction:
      "Perluas flowchart dengan langkah verifikasi pembayaran dan halaman konfirmasi resi agar alur konversi lengkap.",
  },
  {
    id: "harden-edge-cases",
    label: "Tambahkan spesifikasi empty & error state",
    target: "prd",
    instruction:
      "Lengkapi PRD dengan spesifikasi keadaan kosong, loading skeleton, dan pemulihan error jaringan untuk setiap rute utama.",
  },
];
