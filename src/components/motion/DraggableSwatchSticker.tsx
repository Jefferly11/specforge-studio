"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, GripVertical } from "lucide-react";
import { MOTION_SPRINGS } from "@/lib/motion-tokens";
import { pickReadableForeground } from "@/lib/contrast";

interface DraggableSwatchDeckProps {
  colors: string[];
  onApplyPrimary?: (hex: string) => void;
}

export function DraggableSwatchDeck({ colors, onApplyPrimary }: DraggableSwatchDeckProps) {
  const constraintsRef = useRef<HTMLDivElement>(null);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const handleCopy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      setTimeout(() => setCopiedHex(null), 1400);
    } catch {
      setCopiedHex(hex);
      setTimeout(() => setCopiedHex(null), 1400);
    }
  };

  return (
    <div
      ref={constraintsRef}
      data-cursor="Drag"
      className="relative flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-border bg-surface-subtle/60 p-3"
    >
      {colors.map((hex, index) => {
        const fg = pickReadableForeground(hex);
        return (
          <motion.div
            key={`${hex}-${index}`}
            drag
            dragConstraints={constraintsRef}
            dragElastic={0.18}
            whileDrag={{ scale: 1.05, zIndex: 20 }}
            transition={MOTION_SPRINGS.sticker}
            className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 shadow-sm"
            style={{ backgroundColor: hex, color: fg }}
          >
            <GripVertical className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
            <span className="font-mono text-xs font-semibold">{hex}</span>
            <button
              type="button"
              onClick={() => handleCopy(hex)}
              aria-label={`Salin kode warna ${hex}`}
              className="ml-1 inline-flex h-6 w-6 items-center justify-center rounded transition-opacity hover:opacity-80"
              style={{ color: fg }}
            >
              {copiedHex === hex ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
            {onApplyPrimary && (
              <button
                type="button"
                onClick={() => onApplyPrimary(hex)}
                className="rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium"
                style={{ borderColor: fg, color: fg }}
              >
                Pakai
              </button>
            )}
          </motion.div>
        );
      })}
      <span className="ml-auto font-mono text-[11px] text-muted">
        Tarik chip untuk susun moodboard
      </span>
    </div>
  );
}
