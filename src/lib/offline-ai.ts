import { useSyncExternalStore } from "react";
import type { WorkerIn, WorkerOut } from "@/workers/ai.worker";

import { savedBytes } from "@/lib/chunked-download";
import {
  MODEL_HOSTS,
  MODEL_ID,
  PLANS,
  detectPlan,
  modelFileUrl,
  type ModelPlan,
} from "@/lib/offline-plan";

export { MODEL_ID };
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
  /** The one model file chosen for this device (known before any download). */
  plan: ModelPlan | null;
  /** Bytes of the model already saved from an interrupted download. */
  partial: number;
  /** GPU weights are stored but the GPU could not run them; the CPU version is offered. */
  canTryCpu: boolean;
}

let state: AiState = {
  phase: "checking",
  loaded: 0,
  total: 0,
  device: null,
  note: "",
  error: "",
  plan: null,
  partial: 0,
  canTryCpu: false,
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
      set({ phase: "ready", device: m.device, note: "", error: "", canTryCpu: false });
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
        set({ phase: "error", error: m.message, canTryCpu: m.canTryCpu === true });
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

/** Is a complete model file stored on this device? Also reports bytes saved from an unfinished download. */
async function inspectStorage(): Promise<{ cached: boolean; partial: number }> {
  try {
    if (typeof caches === "undefined") return { cached: false, partial: 0 };
    const cache = await caches.open("transformers-cache");
    const keys = await cache.keys();
    const plan = state.plan ?? PLANS.cpu;
    const wanted = MODEL_HOSTS.map((h) => modelFileUrl(plan, h));
    const cached = keys.some((r) => wanted.includes(r.url));
    let partial = 0;
    if (!cached) {
      partial = await savedBytes({
        bytes: plan.bytes,
        partsCache: "creaverse-model-parts",
        partPrefix: plan.dtype,
      });
    }
    return { cached, partial };
  } catch {
    return { cached: false, partial: 0 };
  }
}

const busyOrReady = () => ["downloading", "loading", "ready"].includes(state.phase);
let started = false;
/** Call once when the Mentor opens. Only checks this device and storage; nothing is downloaded. */
export async function initOfflineAi() {
  if (typeof window === "undefined" || started) return;
  if (busyOrReady()) return;
  const plan = state.plan ?? (await detectPlan());
  if (!state.plan) set({ plan });
  const { cached, partial } = await inspectStorage();
  if (busyOrReady()) return;
  set({ phase: cached ? "downloaded" : "needs-download", partial: cached ? 0 : partial });
}

/** Begin the download (first time, or resuming) or load from browser storage. */
export function startOfflineAi() {
  if (typeof window === "undefined" || started) return;
  const plan = state.plan;
  if (!plan) {
    // Plan not known yet (very first tick): decide it, then start.
    void detectPlan().then((p) => {
      set({ plan: p });
      startOfflineAi();
    });
    return;
  }
  started = true;
  set({ phase: "loading", error: "", note: "", canTryCpu: false });
  // Ask the browser not to evict the downloaded model when storage runs low.
  navigator.storage?.persist?.().catch(() => {});
  getWorker().postMessage({ type: "load", plan } satisfies WorkerIn);
}

/** Resume after an error or a dropped connection. Pieces already saved are kept. */
export function retryOfflineAi() {
  started = false;
  worker?.terminate();
  worker = null;
  startOfflineAi();
}

/** Only on the student's explicit confirmation: download the CPU version instead of the GPU one. */
export function switchToCpuModel() {
  started = false;
  worker?.terminate();
  worker = null;
  set({ plan: PLANS.cpu, canTryCpu: false, partial: 0 });
  startOfflineAi();
}

/** True while a download or model start is in progress (used to postpone page reloads). */
export const isOfflineAiBusy = () => state.phase === "downloading" || state.phase === "loading";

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
