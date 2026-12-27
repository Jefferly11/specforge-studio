"use client";

import { create } from "zustand";
import type { AiRuntimeConfig, AgentStepUpdate } from "@/lib/agent/pipeline";

const RUNTIME_STORAGE_KEY = "specforge_ai_runtime_v1";
const THEME_STORAGE_KEY = "specforge_theme_v1";

export type ThemeMode = "light" | "dark";

interface StudioStoreState {
  theme: ThemeMode;
  runtime: AiRuntimeConfig;
  connectionDrawerOpen: boolean;
  connectionCheckStatus: "idle" | "checking" | "connected" | "error";
  connectionCheckMessage: string;
  pipelineSteps: AgentStepUpdate[];
  isGenerating: boolean;

  initClientPreferences: () => void;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  setRuntime: (patch: Partial<AiRuntimeConfig>) => void;
  setConnectionDrawerOpen: (open: boolean) => void;
  testRuntimeConnection: () => Promise<void>;
  setPipelineSteps: (steps: AgentStepUpdate[]) => void;
  setIsGenerating: (val: boolean) => void;
}

const DEFAULT_RUNTIME: AiRuntimeConfig = {
  mode: "demo",
  localBaseUrl: "http://localhost:11434/v1",
  localModel: "llama3.1",
  byokProvider: "gemini",
  byokApiKey: "",
  byokModel: "gemini-2.0-flash",
};

function applyThemeClass(mode: ThemeMode) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", mode === "dark");
  document.documentElement.style.colorScheme = mode;
}

export const useStudioStore = create<StudioStoreState>((set, get) => ({
  theme: "light",
  runtime: DEFAULT_RUNTIME,
  connectionDrawerOpen: false,
  connectionCheckStatus: "idle",
  connectionCheckMessage: "Demo Mode aktif: tidak memerlukan API key atau server lokal.",
  pipelineSteps: [],
  isGenerating: false,

  initClientPreferences: () => {
    if (typeof window === "undefined") return;
    try {
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      const nextTheme: ThemeMode = savedTheme === "dark" ? "dark" : "light";
      applyThemeClass(nextTheme);

      const savedRuntimeRaw = window.localStorage.getItem(RUNTIME_STORAGE_KEY);
      let nextRuntime = DEFAULT_RUNTIME;
      if (savedRuntimeRaw) {
        const parsed = JSON.parse(savedRuntimeRaw);
        nextRuntime = { ...DEFAULT_RUNTIME, ...parsed };
      }

      set({
        theme: nextTheme,
        runtime: nextRuntime,
        connectionCheckMessage:
          nextRuntime.mode === "demo"
            ? "Demo Mode aktif: deterministik dan siap uji tanpa konfigurasi."
            : nextRuntime.mode === "local"
              ? `Siap menghubungkan ke ${nextRuntime.localBaseUrl}`
              : nextRuntime.byokApiKey
                ? `BYOK (${nextRuntime.byokProvider}) tersimpan lokal di browser.`
                : "API Key BYOK belum diisi.",
      });
    } catch {
      applyThemeClass("light");
    }
  },

  setTheme: (mode) => {
    applyThemeClass(mode);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    }
    set({ theme: mode });
  },

  toggleTheme: () => {
    const next: ThemeMode = get().theme === "light" ? "dark" : "light";
    get().setTheme(next);
  },

  setRuntime: (patch) => {
    const updated = { ...get().runtime, ...patch };
    if (typeof window !== "undefined") {
      window.localStorage.setItem(RUNTIME_STORAGE_KEY, JSON.stringify(updated));
    }
    set({
      runtime: updated,
      connectionCheckStatus: "idle",
      connectionCheckMessage:
        updated.mode === "demo"
          ? "Demo Mode aktif: deterministik dan siap uji tanpa konfigurasi."
          : updated.mode === "local"
            ? `Target lokal: ${updated.localBaseUrl} (${updated.localModel})`
            : updated.byokApiKey
              ? `BYOK ${updated.byokProvider.toUpperCase()} siap dipakai (disimpan lokal).`
              : "Masukkan API key Anda agar mode BYOK aktif.",
    });
  },

  setConnectionDrawerOpen: (open) => set({ connectionDrawerOpen: open }),

  testRuntimeConnection: async () => {
    const { runtime } = get();
    if (runtime.mode === "demo") {
      set({
        connectionCheckStatus: "connected",
        connectionCheckMessage: "Demo Mode terhubung. Pipeline 4-agen berjalan 100% lokal di browser.",
      });
      return;
    }

    set({
      connectionCheckStatus: "checking",
      connectionCheckMessage: "Memeriksa koneksi endpoint AI...",
    });

    if (runtime.mode === "local") {
      try {
        const parsed = new URL(runtime.localBaseUrl.trim());
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          throw new Error("Protokol endpoint harus http:// atau https://.");
        }
        const endpoint = `${parsed.toString().replace(/\/+$/, "")}/models`;
        const res = await fetch(endpoint, { method: "GET" });
        if (!res.ok) {
          throw new Error(`Server lokal merespons HTTP ${res.status}.`);
        }
        set({
          connectionCheckStatus: "connected",
          connectionCheckMessage: `Terhubung ke AI lokal (${parsed.host}). Siap menjalankan 4-Agent Pipeline.`,
        });
      } catch {
        set({
          connectionCheckStatus: "error",
          connectionCheckMessage:
            "Tidak dapat menjangkau server Ollama / LM Studio (server mati atau diblokir CORS). Jalankan Ollama dengan OLLAMA_ORIGINS=* atau beralih ke Demo Mode.",
        });
      }
      return;
    }

    if (!runtime.byokApiKey.trim()) {
      set({
        connectionCheckStatus: "error",
        connectionCheckMessage: "API key kosong. Masukkan kunci Gemini atau OpenAI terlebih dahulu.",
      });
      return;
    }

    set({
      connectionCheckStatus: "connected",
      connectionCheckMessage: `Kunci ${runtime.byokProvider.toUpperCase()} tersimpan lokal di browser dan siap dipakai saat Generate Blueprint.`,
    });
  },

  setPipelineSteps: (steps) => set({ pipelineSteps: steps }),
  setIsGenerating: (val) => set({ isGenerating: val }),
}));
