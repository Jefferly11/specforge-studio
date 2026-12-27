export interface ContrastResult {
  ratio: number;
  ratioLabel: string;
  passAA: boolean;
  passAAA: boolean;
  passLargeAA: boolean;
  grade: "AAA" | "AA" | "AA Large" | "Fail";
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

export function normalizeHex(hex: string): string {
  const clean = hex.trim().replace(/^#/, "");
  if (/^[0-9A-Fa-f]{3}$/.test(clean)) {
    return (
      "#" +
      clean
        .split("")
        .map((c) => c + c)
        .join("")
        .toUpperCase()
    );
  }
  if (/^[0-9A-Fa-f]{6}$/.test(clean)) {
    return "#" + clean.toUpperCase();
  }
  return "#141413";
}

export function hexToRgb(hex: string): [number, number, number] {
  const norm = normalizeHex(hex).slice(1);
  return [
    parseInt(norm.slice(0, 2), 16),
    parseInt(norm.slice(2, 4), 16),
    parseInt(norm.slice(4, 6), 16),
  ];
}

export function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [clampByte(r), clampByte(g), clampByte(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function evaluateContrast(fgHex: string, bgHex: string): ContrastResult {
  const ratio = getContrastRatio(fgHex, bgHex);
  const passAA = ratio >= 4.5;
  const passAAA = ratio >= 7.0;
  const passLargeAA = ratio >= 3.0;
  const grade: ContrastResult["grade"] = passAAA
    ? "AAA"
    : passAA
      ? "AA"
      : passLargeAA
        ? "AA Large"
        : "Fail";

  return {
    ratio,
    ratioLabel: `${ratio.toFixed(2)}:1`,
    passAA,
    passAAA,
    passLargeAA,
    grade,
  };
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }
  return [h * 360, s * 100, l * 100];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hn = ((h % 360) + 360) % 360 / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  if (sn === 0) {
    const v = Math.round(ln * 255);
    return [v, v, v];
  }

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  const hue2rgb = (t: number) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };
  return [
    Math.round(hue2rgb(hn + 1 / 3) * 255),
    Math.round(hue2rgb(hn) * 255),
    Math.round(hue2rgb(hn - 1 / 3) * 255),
  ];
}

/**
 * Adjusts foreground color lightness while preserving hue/saturation until
 * the pair meets targetRatio (default 4.65 for comfortable WCAG AA margin).
 */
export function autoFixContrastColor(
  fgHex: string,
  bgHex: string,
  targetRatio = 4.65
): string {
  const normFg = normalizeHex(fgHex);
  const normBg = normalizeHex(bgHex);
  if (getContrastRatio(normFg, normBg) >= targetRatio) return normFg;

  const bgLum = relativeLuminance(normBg);
  const [h, s, l] = rgbToHsl(...hexToRgb(normFg));
  const shouldDarken = bgLum > 0.35;

  let bestHex = shouldDarken ? "#141413" : "#FFFFFF";
  for (let step = 1; step <= 95; step++) {
    const nextL = shouldDarken ? Math.max(4, l - step) : Math.min(97, l + step);
    const candidate = rgbToHex(...hslToRgb(h, s, nextL));
    if (getContrastRatio(candidate, normBg) >= targetRatio) {
      bestHex = candidate;
      break;
    }
  }
  return bestHex;
}

export function pickReadableForeground(bgHex: string): string {
  const onDark = getContrastRatio("#FFFFFF", bgHex);
  const onLight = getContrastRatio("#141413", bgHex);
  return onDark >= onLight ? "#FFFFFF" : "#141413";
}
