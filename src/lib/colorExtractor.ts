import { rgbToHex } from "@/lib/contrast";

const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_FILE_BYTES = 10 * 1024 * 1024;

export interface ExtractedMoodboardResult {
  fileName: string;
  previewUrl: string;
  palette: string[];
}

function colorDistance(a: [number, number, number], b: [number, number, number]): number {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Extracts 5 perceptually distinct dominant and accent colors from an uploaded
 * UI screenshot using a downsampled offscreen HTML5 Canvas.
 */
export async function extractPaletteFromImageFile(
  file: File
): Promise<ExtractedMoodboardResult> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error("Format gambar tidak didukung. Gunakan file PNG, JPG, atau WebP.");
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error("Ukuran gambar melebihi batas 10 MB. Kompres gambar terlebih dahulu.");
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Gagal membaca file gambar."));
    };
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Gambar tidak valid atau rusak."));
    el.src = dataUrl;
  });

  const canvas = document.createElement("canvas");
  const maxDim = 96;
  const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
  canvas.width = Math.max(1, Math.round((img.width || 1) * scale));
  canvas.height = Math.max(1, Math.round((img.height || 1) * scale));

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("Canvas 2D tidak tersedia pada browser ini.");
  }
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const buckets = new Map<
    string,
    { r: number; g: number; b: number; count: number; saturation: number }
  >();

  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3];
    if (alpha < 180) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    // Quantize into 24-step color cubes for fast clustering
    const qr = Math.round(r / 24) * 24;
    const qg = Math.round(g / 24) * 24;
    const qb = Math.round(b / 24) * 24;
    const key = `${qr}-${qg}-${qb}`;

    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;

    const existing = buckets.get(key);
    if (existing) {
      existing.r += r;
      existing.g += g;
      existing.b += b;
      existing.count += 1;
      existing.saturation += sat;
    } else {
      buckets.set(key, { r, g, b, count: 1, saturation: sat });
    }
  }

  const candidates = Array.from(buckets.values())
    .map((bucket) => ({
      rgb: [
        Math.round(bucket.r / bucket.count),
        Math.round(bucket.g / bucket.count),
        Math.round(bucket.b / bucket.count),
      ] as [number, number, number],
      score: bucket.count * (1 + (bucket.saturation / bucket.count) * 1.45),
    }))
    .sort((a, b) => b.score - a.score);

  const selected: [number, number, number][] = [];
  for (const cand of candidates) {
    if (selected.length >= 5) break;
    const tooClose = selected.some((prev) => colorDistance(prev, cand.rgb) < 48);
    if (!tooClose) selected.push(cand.rgb);
  }

  // Fill remaining slots with next top colors if image is monochromatic
  for (const cand of candidates) {
    if (selected.length >= 5) break;
    const exactMatch = selected.some((prev) => colorDistance(prev, cand.rgb) < 12);
    if (!exactMatch) selected.push(cand.rgb);
  }

  const palette = selected.map(([r, g, b]) => rgbToHex(r, g, b));
  return {
    fileName: file.name,
    previewUrl: dataUrl,
    palette: palette.length > 0 ? palette : ["#F7F6F2", "#1D4ED8", "#C2410C", "#141413", "#DFDBD0"],
  };
}
