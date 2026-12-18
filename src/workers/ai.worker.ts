/// <reference lib="webworker" />
// On-device AI engine. All model loading and generation happens here so the UI thread never freezes.
import {
  AutoModelForCausalLM,
  AutoTokenizer,
  TextStreamer,
  env,
  type PreTrainedModel,
  type PreTrainedTokenizer,
} from "@huggingface/transformers";
// Serve the ONNX runtime files from our own origin instead of a public CDN so they
// are available without a connection after the first visit.
import ortMjsUrl from "../../node_modules/@huggingface/transformers/dist/ort-wasm-simd-threaded.jsep.mjs?url";
import ortWasmUrl from "../../node_modules/@huggingface/transformers/dist/ort-wasm-simd-threaded.jsep.wasm?url";

import { downloadToCache } from "../lib/chunked-download";
import { MODEL_HOSTS, MODEL_ID, modelFileUrl, type ModelPlan } from "../lib/offline-plan";

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export type WorkerIn =
  | { type: "load"; plan: ModelPlan }
  | {
      type: "generate";
      id: number;
      messages: ChatMessage[];
      maxNewTokens: number;
      temperature: number;
    };

export type WorkerOut =
  | { type: "progress"; loaded: number; total: number }
  | { type: "status"; message: string }
  | { type: "ready"; device: "webgpu" | "wasm"; dtype: string }
  | { type: "token"; id: number; text: string }
  | { type: "done"; id: number; text: string }
  | { type: "error"; id?: number; message: string; canTryCpu?: boolean };

const ctx = self as unknown as DedicatedWorkerGlobalScope;
const post = (m: WorkerOut) => ctx.postMessage(m);

env.allowLocalModels = false;
env.useBrowserCache = true; // weights are stored in the browser Cache ("transformers-cache")
if (env.backends.onnx.wasm) {
  env.backends.onnx.wasm.wasmPaths = { mjs: ortMjsUrl, wasm: ortWasmUrl };
  // Multi-threading needs cross-origin isolation; otherwise stay on one thread.
  env.backends.onnx.wasm.numThreads = self.crossOriginIsolated
    ? Math.min(4, self.navigator.hardwareConcurrency || 2)
    : 1;
}

const files = new Map<string, { loaded: number; total: number }>();
function onProgress(p: { status: string; file?: string; loaded?: number; total?: number }) {
  if (p.status === "progress" && p.file && p.total) {
    files.set(p.file, { loaded: p.loaded ?? 0, total: p.total });
    let loaded = 0;
    let total = 0;
    for (const f of files.values()) {
      loaded += f.loaded;
      total += f.total;
    }
    post({ type: "progress", loaded, total });
  }
}

let tokenizer: PreTrainedTokenizer | null = null;
let model: PreTrainedModel | null = null;
let loading: Promise<void> | null = null;
let activePlan: ModelPlan | null = null;
let weightsStored = false;

// ---- Resumable weight download (see lib/chunked-download.ts) -----------------------------
const PARTS_CACHE = "creaverse-model-parts";
const MODEL_CACHE = "transformers-cache";

/** Returns true when the weights are stored; false if resumable mode is unavailable. */
function ensureWeights(plan: ModelPlan, host: string): Promise<boolean> {
  return downloadToCache({
    url: modelFileUrl(plan, host),
    bytes: plan.bytes,
    finalCache: MODEL_CACHE,
    partsCache: PARTS_CACHE,
    partPrefix: plan.dtype,
    onProgress: (loaded, total) => post({ type: "progress", loaded, total }),
  });
}

/** Remove model files from earlier attempts that this device will not use (frees storage). */
async function removeUnusedModelFiles(plan: ModelPlan) {
  try {
    const keep = new Set(MODEL_HOSTS.map((h) => modelFileUrl(plan, h)));
    const cache = await caches.open(MODEL_CACHE);
    for (const req of await cache.keys()) {
      if (/\/onnx\/model[^/]*\.onnx(_data)?$/.test(req.url) && !keep.has(req.url)) {
        await cache.delete(req);
      }
    }
  } catch {
    /* best effort */
  }
}

/** Hosts to try, with a host that already holds the finished model file first (works offline). */
async function hostsToTry(plan: ModelPlan): Promise<string[]> {
  const stored: string[] = [];
  const rest: string[] = [];
  try {
    const cache = await caches.open(MODEL_CACHE);
    for (const h of MODEL_HOSTS) {
      ((await cache.match(modelFileUrl(plan, h))) ? stored : rest).push(h);
    }
  } catch {
    return [...MODEL_HOSTS];
  }
  return [...stored, ...rest];
}

function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("The download source did not respond.")), ms);
    work.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      },
    );
  });
}

async function load(plan: ModelPlan) {
  activePlan = plan;
  // 1) Get the tokenizer and the one weights file this device needs (resumable, a single download,
  //    never a second model). If a host fails or stalls, the same file is requested from the next
  //    host; pieces already saved are reused.
  let host: string | null = null;
  let lastErr: unknown;
  for (const candidate of await hostsToTry(plan)) {
    try {
      files.clear();
      env.remoteHost = `${candidate}/`;
      if (candidate !== MODEL_HOSTS[0]) {
        post({
          type: "status",
          message: "The main download source is not responding — trying a backup source…",
        });
      }
      tokenizer = await withTimeout(
        AutoTokenizer.from_pretrained(MODEL_ID, { progress_callback: onProgress }),
        30_000,
      );
      weightsStored = await ensureWeights(plan, candidate);
      host = candidate;
      break;
    } catch (err) {
      lastErr = err;
    }
  }
  if (!host) throw lastErr instanceof Error ? lastErr : new Error("Could not download the model.");
  post({ type: "status", message: "" });
  // 2) Create the model session from the stored file. No other model is ever tried automatically.
  files.clear();
  env.remoteHost = `${host}/`;
  model = await AutoModelForCausalLM.from_pretrained(MODEL_ID, {
    dtype: plan.dtype,
    device: plan.device,
    progress_callback: onProgress,
  });
  post({ type: "ready", device: plan.device, dtype: plan.dtype });
  void removeUnusedModelFiles(plan);
}

function ensureLoaded(plan?: ModelPlan) {
  if (!loading) {
    if (!plan) throw new Error("The AI engine has not been started.");
    loading = load(plan).catch((err) => {
      loading = null;
      model = null;
      throw err;
    });
  }
  return loading;
}

async function generate(msg: Extract<WorkerIn, { type: "generate" }>) {
  await ensureLoaded();
  if (!model || !tokenizer) throw new Error("Model is not loaded.");
  const inputs = tokenizer.apply_chat_template(msg.messages, {
    add_generation_prompt: true,
    return_dict: true,
    // Qwen3 "thinking" mode wastes tokens on small phones; answer directly.
    enable_thinking: false,
  } as Record<string, unknown>) as { input_ids: { dims: number[] } };

  let text = "";
  const streamer = new TextStreamer(tokenizer, {
    skip_prompt: true,
    skip_special_tokens: true,
    callback_function: (t: string) => {
      text += t;
      post({ type: "token", id: msg.id, text: t });
    },
  });
  await model.generate({
    ...inputs,
    max_new_tokens: msg.maxNewTokens,
    do_sample: true,
    temperature: msg.temperature,
    top_k: 20,
    top_p: 0.8,
    repetition_penalty: 1.05,
    streamer,
  } as Record<string, unknown>);
  post({ type: "done", id: msg.id, text });
}

ctx.onmessage = (e: MessageEvent<WorkerIn>) => {
  const msg = e.data;
  if (msg.type === "load") {
    ensureLoaded(msg.plan).catch((err) =>
      post({
        type: "error",
        message: errMsg(err),
        // The weights are on the device but the GPU could not run them: the student may choose
        // the CPU version (a different, explicitly confirmed download).
        canTryCpu: activePlan?.device === "webgpu" && weightsStored,
      }),
    );
  } else if (msg.type === "generate") {
    generate(msg).catch((err) => post({ type: "error", id: msg.id, message: errMsg(err) }));
  }
};

function errMsg(err: unknown) {
  return err instanceof Error ? err.message : String(err);
}
