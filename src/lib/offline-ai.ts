import { useSyncExternalStore } from "react";
import type { WorkerIn, WorkerOut } from "@/workers/ai.worker";

export const MODEL_ID = "onnx-community/Qwen3-0.6B-ONNX";
/** Approximate one-time download size of the q4f16 weights. */
export const MODEL_APPROX_MB = 570;
/** Chat context sent to the model: only the last few messages, to protect low-end phones. */
export const CONTEXT_MESSAGES = 4;
export const MAX_NEW_TOKENS = 400;

export type AiPhase =
  | "checking" // looking at browser storage
  | "needs-download" // first visit: waiting for the student to start the download
  | "downloaded" // model is stored on this device but not loaded into memory yet
  | "downloading"
  | "loading" // cached, warming up into memory
  | "ready"
  | "error";

export interface AiState {
  phase: AiPhase;
  loaded: number;
  total: number;
  device: "webgpu" | "wasm" | null;
  note: string;
  error: string;
}

let state: AiState = {
  phase: "checking",
  loaded: 0,
  total: 0,
  device: null,
  note: "",
  error: "",
};
const listeners = new Set<() => void>();
function set(patch: Partial<AiState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const getOfflineState = () => state;
export function useOfflineAi(): AiState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => state,
  );
}

let worker: Worker | null = null;
let readyWaiters: { resolve: () => void; reject: (e: Error) => void }[] = [];
let nextId = 1;
const jobs = new Map<
  number,
  { onToken?: (t: string) => void; resolve: (t: string) => void; reject: (e: Error) => void }
>();

function getWorker(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL("../workers/ai.worker.ts", import.meta.url), { type: "module" });
  worker.onmessage = (e: MessageEvent<WorkerOut>) => {
    const m = e.data;
    if (m.type === "progress") {
      set({ phase: "downloading", loaded: m.loaded, total: m.total });
    } else if (m.type === "status") {
      set({ note: m.message });
    } else if (m.type === "ready") {
      set({ phase: "ready", device: m.device, note: "", error: "" });
      readyWaiters.forEach((w) => w.resolve());
      readyWaiters = [];
    } else if (m.type === "token") {
      jobs.get(m.id)?.onToken?.(m.text);
    } else if (m.type === "done") {
      jobs.get(m.id)?.resolve(m.text);
      jobs.delete(m.id);
    } else if (m.type === "error") {
      if (m.id !== undefined) {
        jobs.get(m.id)?.reject(new Error(m.message));
        jobs.delete(m.id);
      } else {
        set({ phase: "error", error: m.message });
        readyWaiters.forEach((w) => w.reject(new Error(m.message)));
        readyWaiters = [];
      }
    }
  };
  worker.onerror = (e) => {
    const message = e.message || "The AI engine failed to start.";
    set({ phase: "error", error: message });
    readyWaiters.forEach((w) => w.reject(new Error(message)));
    readyWaiters = [];
    jobs.forEach((j) => j.reject(new Error(message)));
    jobs.clear();
    worker = null;
  };
  return worker;
}

/** True when the model weights are already stored in this browser (so no download is needed). */
export async function isModelCached(): Promise<boolean> {
  try {
    if (typeof caches === "undefined") return false;
    const cache = await caches.open("transformers-cache");
    const keys = await cache.keys();
    return keys.some((r) => r.url.includes(MODEL_ID) && /model_q4(f16)?\.onnx/.test(r.url));
  } catch {
    return false;
  }
}

let started = false;
/** Call once when the Mentor opens. Only checks storage; the model is loaded when first needed. */
export async function initOfflineAi() {
  if (typeof window === "undefined" || started) return;
  const cached = await isModelCached();
  if (state.phase === "downloading" || state.phase === "ready") return;
  set({ phase: cached ? "downloaded" : "needs-download" });
}

/** Begin download (first time) or load from browser storage. */
export function startOfflineAi() {
  if (typeof window === "undefined" || started) return;
  started = true;
  set({ phase: "loading", error: "", note: "" });
  // Ask the browser not to evict the downloaded model when storage runs low.
  navigator.storage?.persist?.().catch(() => {});
  getWorker().postMessage({ type: "load" } satisfies WorkerIn);
}

export function retryOfflineAi() {
  started = false;
  worker?.terminate();
  worker = null;
  startOfflineAi();
}

function whenReady(): Promise<void> {
  if (state.phase === "ready") return Promise.resolve();
  if (state.phase === "error") return Promise.reject(new Error(state.error));
  return new Promise((resolve, reject) => readyWaiters.push({ resolve, reject }));
}

export interface GenerateOptions {
  maxNewTokens?: number;
  temperature?: number;
  onToken?: (t: string) => void;
}

/** Run the model on the device. Streams tokens through onToken and resolves with the full text. */
export async function generateOffline(
  messages: { role: "system" | "user" | "assistant"; content: string }[],
  opts: GenerateOptions = {},
): Promise<string> {
  startOfflineAi();
  await whenReady();
  const id = nextId++;
  const text = await new Promise<string>((resolve, reject) => {
    jobs.set(id, { onToken: opts.onToken, resolve, reject });
    getWorker().postMessage({
      type: "generate",
      id,
      messages,
      maxNewTokens: Math.min(opts.maxNewTokens ?? MAX_NEW_TOKENS, MAX_NEW_TOKENS),
      temperature: opts.temperature ?? 0.7,
    } satisfies WorkerIn);
  });
  return stripThinking(text);
}

/** Remove any leaked <think> blocks. */
export function stripThinking(text: string): string {
  return text
    .replace(/<think>[\s\S]*?<\/think>/g, "")
    .replace(/<think>[\s\S]*$/, "")
    .trim();
}

export function formatMB(bytes: number): string {
  return (bytes / 1024 / 1024).toFixed(bytes > 100 * 1024 * 1024 ? 0 : 1);
}
