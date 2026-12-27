"use client";

import { useMemo, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { CheckCircle2, Download, FileText, X } from "lucide-react";
import type { BlueprintProject } from "@/lib/agent/schema";
import { downloadBlueprintZip, getExportManifest } from "@/lib/exportZip";

interface ExportZipModalProps {
  project: BlueprintProject;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ExportZipModal({ project, open, onOpenChange }: ExportZipModalProps) {
  const manifest = useMemo(() => getExportManifest(project), [project]);
  const [downloading, setDownloading] = useState(false);
  const [doneInfo, setDoneInfo] = useState<string | null>(null);

  const handleDownload = async () => {
    setDownloading(true);
    setDoneInfo(null);
    try {
      const result = await downloadBlueprintZip(project);
      setDoneInfo(
        `Arsip ${result.archiveName} (${result.fileCount} berkas) selesai dikemas dalam ${result.durationMs} ms.`
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px]" />
        <Dialog.Content
          aria-describedby="export-zip-desc"
          className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-surface p-5 shadow-2xl focus:outline-none sm:p-6"
        >
          <div className="flex items-start justify-between gap-3 border-b border-border pb-3.5">
            <div>
              <Dialog.Title className="font-display text-lg font-bold text-ink">
                Export Complete Blueprint ZIP
              </Dialog.Title>
              <Dialog.Description id="export-zip-desc" className="mt-0.5 text-xs text-muted">
                Seluruh perubahan terbaru dari Editor, Design Playground, dan Flowchart otomatis ikut dikemas.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Tutup dialog ekspor ZIP"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-border text-ink hover:bg-surface-subtle"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          <ul className="mt-4 max-h-64 divide-y divide-border overflow-y-auto rounded-xl border border-border bg-background">
            {manifest.map((item) => (
              <li key={item.filename} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <FileText className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs font-semibold text-ink">
                      {item.filename}
                    </p>
                    <p className="truncate text-[11px] text-muted">{item.description}</p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-muted">
                  {(item.sizeBytes / 1024).toFixed(1)} KB
                </span>
              </li>
            ))}
          </ul>

          {doneInfo && (
            <div
              role="status"
              className="mt-3.5 flex items-start gap-2 rounded-lg border border-success bg-success-bg px-3 py-2.5 text-xs text-success"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{doneInfo}</span>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
            <Dialog.Close asChild>
              <button
                type="button"
                className="min-h-[44px] rounded-lg border border-border bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-subtle"
              >
                Tutup
              </button>
            </Dialog.Close>
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-60"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{downloading ? "Mengemas ZIP..." : "Download Blueprint ZIP"}</span>
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
