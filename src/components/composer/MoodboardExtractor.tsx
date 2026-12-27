"use client";

import { useRef, useState } from "react";
import { ImagePlus, Trash2, AlertCircle } from "lucide-react";
import {
  extractPaletteFromImageFile,
  type ExtractedMoodboardResult,
} from "@/lib/colorExtractor";
import { DraggableSwatchDeck } from "@/components/motion/DraggableSwatchSticker";

interface MoodboardExtractorProps {
  extractedPalette: string[];
  onPaletteChange: (hexes: string[]) => void;
}

export function MoodboardExtractor({
  extractedPalette,
  onPaletteChange,
}: MoodboardExtractorProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploads, setUploads] = useState<ExtractedMoodboardResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [loading, setLoading] = useState(false);

  const processFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    setLoading(true);
    try {
      const files = Array.from(fileList).slice(0, 3 - uploads.length);
      if (files.length === 0) {
        setError("Maksimal 3 screenshot referensi. Hapus salah satu untuk mengganti.");
        setLoading(false);
        return;
      }

      const nextResults: ExtractedMoodboardResult[] = [];
      for (const file of files) {
        const res = await extractPaletteFromImageFile(file);
        nextResults.push(res);
      }

      const combined = [...uploads, ...nextResults].slice(0, 3);
      setUploads(combined);

      // Deduplicate top 5 colors across uploaded references
      const merged = Array.from(new Set(combined.flatMap((u) => u.palette))).slice(0, 5);
      onPaletteChange(merged);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengekstrak warna dari gambar.");
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const removeUpload = (index: number) => {
    const next = uploads.filter((_, i) => i !== index);
    setUploads(next);
    const merged = Array.from(new Set(next.flatMap((u) => u.palette))).slice(0, 5);
    onPaletteChange(merged);
    setError(null);
  };

  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-bold text-ink">
            Screenshot Moodboard & Color Extractor
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            Unggah 1 sampai 3 screenshot referensi UI (PNG, JPG, WebP) untuk mengekstrak 5 warna dominan di browser.
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-border bg-surface-subtle px-2.5 py-0.5 font-mono text-[11px] text-muted">
          Opsional
        </span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingOver(true);
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingOver(false);
          void processFiles(e.dataTransfer.files);
        }}
        className={`mt-3.5 flex flex-col items-center justify-center rounded-xl border border-dashed p-5 text-center transition-colors ${
          isDraggingOver
            ? "border-primary bg-surface-subtle"
            : "border-border bg-background/70"
        }`}
      >
        <ImagePlus className="h-6 w-6 text-primary" aria-hidden="true" strokeWidth={1.75} />
        <p className="mt-2 text-xs font-medium text-ink">
          {loading
            ? "Mengekstrak palet warna dari piksel gambar..."
            : "Tarik gambar referensi ke sini atau pilih file dari perangkat"}
        </p>
        <p className="mt-0.5 font-mono text-[11px] text-muted">
          Diproses 100% lokal via HTML5 Canvas · Maks 10 MB per file
        </p>
        <input
          ref={inputRef}
          id="moodboard-upload"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          onChange={(e) => void processFiles(e.target.files)}
          className="sr-only"
        />
        <label
          htmlFor="moodboard-upload"
          className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-primary hover:text-primary"
        >
          Pilih Screenshot Referensi
        </label>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg border border-danger bg-danger-bg px-3 py-2.5 text-xs text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {uploads.length > 0 && (
        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {uploads.map((item, idx) => (
              <div
                key={`${item.fileName}-${idx}`}
                className="group relative overflow-hidden rounded-lg border border-border bg-background"
              >
                <img
                  src={item.previewUrl}
                  alt={`Referensi moodboard ${item.fileName}`}
                  width={160}
                  height={96}
                  className="h-20 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeUpload(idx)}
                  aria-label={`Hapus referensi ${item.fileName}`}
                  className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-md bg-ink/80 text-background transition-opacity hover:bg-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          {extractedPalette.length > 0 && (
            <div className="space-y-1.5">
              <p className="font-mono text-[11px] font-medium text-muted">
                PALET TERDETEKSI (DIKUNCI KE ART DIRECTOR AGENT)
              </p>
              <DraggableSwatchDeck colors={extractedPalette} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
