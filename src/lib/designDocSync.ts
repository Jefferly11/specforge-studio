import type { DesignTokens } from "@/lib/agent/schema";
import { evaluateContrast } from "@/lib/contrast";

export function buildCssVariablesBlock(tokens: DesignTokens): string {
  const { colors, radius, fonts } = tokens;
  return `:root {
  --background: ${colors.background};
  --surface: ${colors.surface};
  --primary: ${colors.primary};
  --primary-foreground: ${colors.primaryForeground};
  --secondary: ${colors.secondary};
  --border: ${colors.border};
  --text-primary: ${colors.textPrimary};
  --text-muted: ${colors.textMuted};

  --font-display: "${fonts.display}", serif, sans-serif;
  --font-body: "${fonts.body}", system-ui, sans-serif;
  --font-mono: "${fonts.mono}", ui-monospace, monospace;

  --radius-sm: ${radius.sm}px;
  --radius-md: ${radius.md}px;
  --radius-lg: ${radius.lg}px;
}`;
}

export function syncDesignMarkdown(
  projectName: string,
  industry: string,
  tokens: DesignTokens
): string {
  const { colors, fonts, radius, vibe } = tokens;
  const textRatio = evaluateContrast(colors.textPrimary, colors.background);
  const mutedRatio = evaluateContrast(colors.textMuted, colors.background);
  const btnRatio = evaluateContrast(colors.primaryForeground, colors.primary);
  const secondaryRatio = evaluateContrast(colors.secondary, colors.surface);

  return `# Design System & Visual Direction: ${projectName}

## 1. Visual Direction
- **Industri**: ${industry}
- **Karakter & Vibe**: ${vibe.join(", ")}
- **Guardrail Anti-Generik**: Palet disusun dari karakter domain ${industry} dengan 100% kode hex konkret, hierarki berbasis kontras tonal + border hairline, serta tanpa gradasi ungu-biru default.

## 2. Palet Warna & Audit Kontras WCAG 2.1
| Token | Hex | Peran | Rasio Kontras |
|-------|-----|-------|---------------|
| \`--background\` | \`${colors.background}\` | Latar halaman utama | Base |
| \`--surface\` | \`${colors.surface}\` | Permukaan kartu & panel | Base |
| \`--primary\` | \`${colors.primary}\` | Aksi utama & indikator aktif | ${btnRatio.ratioLabel} (${btnRatio.grade}) |
| \`--primary-foreground\` | \`${colors.primaryForeground}\` | Teks di atas warna primary | ${btnRatio.ratioLabel} (${btnRatio.grade}) |
| \`--secondary\` | \`${colors.secondary}\` | Aksen sekunder & penanda status | ${secondaryRatio.ratioLabel} (${secondaryRatio.grade}) |
| \`--border\` | \`${colors.border}\` | Garis pemisah struktural 1px | Hairline |
| \`--text-primary\` | \`${colors.textPrimary}\` | Heading dan isi utama | ${textRatio.ratioLabel} (${textRatio.grade}) |
| \`--text-muted\` | \`${colors.textMuted}\` | Metadata dan deskripsi sekunder | ${mutedRatio.ratioLabel} (${mutedRatio.grade}) |

## 3. Tipografi (Google Fonts)
- **Display / Heading**: \`${fonts.display}\`
- **Body / Interface**: \`${fonts.body}\`
- **Monospace / Code**: \`${fonts.mono}\`

## 4. Radius & Struktur Komponen
- Kontrol kecil (tombol, input, tab): \`${radius.sm}px\`
- Kartu konten & panel: \`${radius.md}px\`
- Modal & container utama: \`${radius.lg}px\`

## 5. CSS Variables Siap Pakai
\`\`\`css
${buildCssVariablesBlock(tokens)}
\`\`\`
`;
}
