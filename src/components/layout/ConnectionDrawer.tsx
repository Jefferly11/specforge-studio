"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw,
  Server,
  ShieldCheck,
  X,
} from "lucide-react";
import { useStudioStore } from "@/store/useStudioStore";
import type { AiRuntimeMode } from "@/lib/agent/pipeline";

const RUNTIME_MODES: {
  id: AiRuntimeMode;
  title: string;
  desc: string;
  icon: typeof Cpu;
}[] = [
  {
    id: "demo",
    title: "Built-in Demo Mode",
    desc: "Deterministik di browser tanpa API key atau server eksternal.",
    icon: Cpu,
  },
  {
    id: "local",
    title: "Local AI (Ollama / LM Studio)",
    desc: "Hubungkan endpoint OpenAI-compatible lokal di komputer Anda.",
    icon: Server,
  },
  {
    id: "byok",
    title: "BYOK Cloud API",
    desc: "Pakai kunci Gemini atau OpenAI pribadi yang tersimpan di browser.",
    icon: KeyRound,
  },
];

export function ConnectionDrawer() {
  const {
    runtime,
    connectionDrawerOpen,
    connectionCheckStatus,
    connectionCheckMessage,
    setRuntime,
    setConnectionDrawerOpen,
    testRuntimeConnection,
  } = useStudioStore();
  const [showKey, setShowKey] = useState(false);

  return (
    <Dialog.Root open={connectionDrawerOpen} onOpenChange={setConnectionDrawerOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px]" />
        <Dialog.Content
          aria-describedby="ai-runtime-desc"
          className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border bg-surface shadow-2xl focus:outline-none"
        >
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <Dialog.Title className="font-display text-lg font-bold text-ink">
                AI Runtime & Model Connection
              </Dialog.Title>
              <Dialog.Description id="ai-runtime-desc" className="text-xs text-muted">
                Pilih mesin 4-Agent Blueprint Pipeline. Kredensial tidak pernah dikirim ke server pihak ketiga.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Tutup panel koneksi AI"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-border text-ink hover:bg-surface-subtle"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto p-5">
            <fieldset className="space-y-2.5">
              <legend className="text-xs font-semibold text-muted">Mode Mesin AI</legend>
              {RUNTIME_MODES.map((m) => {
                const Icon = m.icon;
                const active = runtime.mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setRuntime({ mode: m.id })}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                      active
                        ? "border-primary bg-surface-subtle"
                        : "border-border bg-surface hover:bg-surface-subtle/50"
                    }`}
                  >
                    <Icon
                      className={`mt-0.5 h-4 w-4 shrink-0 ${active ? "text-primary" : "text-muted"}`}
                      aria-hidden="true"
                      strokeWidth={1.75}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-ink">{m.title}</span>
                        {active && (
                          <span className="rounded-full bg-primary px-2 py-0.5 font-mono text-[10px] font-medium text-primary-foreground">
                            Aktif
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-muted">{m.desc}</p>
                    </div>
                  </button>
                );
              })}
            </fieldset>

            {runtime.mode === "local" && (
              <div className="space-y-3 rounded-xl border border-border bg-background p-4">
                <div>
                  <label htmlFor="local-base-url" className="block text-xs font-semibold text-ink">
                    Base URL Endpoint (OpenAI-compatible)
                  </label>
                  <input
                    id="local-base-url"
                    type="url"
                    value={runtime.localBaseUrl}
                    onChange={(e) => setRuntime({ localBaseUrl: e.target.value })}
                    placeholder="http://localhost:11434/v1"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-border bg-surface px-3 font-mono text-xs text-ink"
                  />
                </div>
                <div>
                  <label htmlFor="local-model" className="block text-xs font-semibold text-ink">
                    Nama Model Lokal
                  </label>
                  <input
                    id="local-model"
                    type="text"
                    value={runtime.localModel}
                    onChange={(e) => setRuntime({ localModel: e.target.value })}
                    placeholder="llama3.1"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-border bg-surface px-3 font-mono text-xs text-ink"
                  />
                </div>
                <div className="rounded-lg border border-border bg-surface p-3 text-xs text-muted">
                  <p className="font-semibold text-ink">Panduan jika terblokir CORS:</p>
                  <p className="mt-1">
                    Jalankan Ollama dengan variabel lingkungan <code className="font-mono text-ink">OLLAMA_ORIGINS=*</code>, atau aktifkan CORS pada menu Local Server di LM Studio.
                  </p>
                </div>
              </div>
            )}

            {runtime.mode === "byok" && (
              <div className="space-y-3 rounded-xl border border-border bg-background p-4">
                <div>
                  <label htmlFor="byok-provider" className="block text-xs font-semibold text-ink">
                    Penyedia Cloud API
                  </label>
                  <select
                    id="byok-provider"
                    value={runtime.byokProvider}
                    onChange={(e) =>
                      setRuntime({
                        byokProvider: e.target.value as "gemini" | "openai",
                        byokModel:
                          e.target.value === "gemini" ? "gemini-2.0-flash" : "gpt-4o-mini",
                      })
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-border bg-surface px-3 text-sm text-ink"
                  >
                    <option value="gemini">Google Gemini REST API</option>
                    <option value="openai">OpenAI Chat Completions API</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="byok-model" className="block text-xs font-semibold text-ink">
                    Model ID
                  </label>
                  <input
                    id="byok-model"
                    type="text"
                    value={runtime.byokModel}
                    onChange={(e) => setRuntime({ byokModel: e.target.value })}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-border bg-surface px-3 font-mono text-xs text-ink"
                  />
                </div>

                <div>
                  <label htmlFor="byok-key" className="block text-xs font-semibold text-ink">
                    API Key (hanya disimpan di browser ini)
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <input
                      id="byok-key"
                      type={showKey ? "text" : "password"}
                      value={runtime.byokApiKey}
                      onChange={(e) => setRuntime({ byokApiKey: e.target.value })}
                      placeholder="Tempel API key Anda..."
                      autoComplete="off"
                      className="min-h-[44px] flex-1 rounded-lg border border-border bg-surface px-3 font-mono text-xs text-ink"
                    />
                    <button
                      type="button"
                      onClick={() => setShowKey((v) => !v)}
                      aria-label={showKey ? "Sembunyikan API key" : "Tampilkan API key"}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-border bg-surface text-ink hover:bg-surface-subtle"
                    >
                      {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-lg border border-border bg-surface p-3 text-xs text-muted">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                  <span>
                    API key hanya tersimpan di <code className="font-mono text-ink">localStorage</code> perangkat Anda dan langsung dikirim ke endpoint resmi penyedia yang dipilih.
                  </span>
                </div>
              </div>
            )}

            {/* Status Box */}
            <div
              role="status"
              aria-live="polite"
              className={`rounded-xl border p-3.5 text-xs ${
                connectionCheckStatus === "error"
                  ? "border-danger bg-danger-bg text-danger"
                  : connectionCheckStatus === "connected"
                    ? "border-success bg-success-bg text-success"
                    : "border-border bg-surface-subtle text-ink"
              }`}
            >
              <div className="flex items-start gap-2">
                {connectionCheckStatus === "error" ? (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <div className="space-y-2">
                  <p className="font-medium leading-relaxed">{connectionCheckMessage}</p>
                  {connectionCheckStatus === "error" && runtime.mode !== "demo" && (
                    <button
                      type="button"
                      onClick={() => setRuntime({ mode: "demo" })}
                      className="inline-flex min-h-[36px] items-center rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
                    >
                      Gunakan Demo Mode Instan
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-border p-4">
            <button
              type="button"
              onClick={testRuntimeConnection}
              disabled={connectionCheckStatus === "checking"}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${connectionCheckStatus === "checking" ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>Uji Koneksi</span>
            </button>
            <Dialog.Close asChild>
              <button
                type="button"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-ink hover:bg-surface-subtle"
              >
                Selesai
              </button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
