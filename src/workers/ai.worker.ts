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

export const MODEL_ID = "onnx-community/Qwen3-0.6B-ONNX";

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export type WorkerIn =
  | { type: "load" }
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
  | { type: "error"; id?: number; message: string };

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

async function tryLoad(device: "webgpu" | "wasm", dtype: "q4f16" | "q4") {
  files.clear();
  model = await AutoModelForCausalLM.from_pretrained(MODEL_ID, {
    dtype,
    device,
    progress_callback: onProgress,
  });
  post({ type: "ready", device, dtype });
}

async function load() {
  tokenizer = await AutoTokenizer.from_pretrained(MODEL_ID, { progress_callback: onProgress });

  // 1) WebGPU with the compact q4f16 weights (~570 MB).
  const hasGpu = "gpu" in self.navigator;
  if (hasGpu) {
    try {
      await tryLoad("webgpu", "q4f16");
      return;
    } catch (err) {
      console.warn("WebGPU load failed, falling back to CPU (wasm)", err);
      post({ type: "status", message: "WebGPU is not available here — using CPU mode…" });
    }
  }
  // 2) CPU (wasm) with the same compact weights.
  try {
    await tryLoad("wasm", "q4f16");
    return;
  } catch (err) {
    console.warn("q4f16 is not supported on CPU here, trying the CPU-compatible q4 weights", err);
  }
  // 3) Last resort for CPUs without fp16 support: the larger q4 weights (never fp16/fp32).
  post({
    type: "status",
    message: "This phone needs the CPU-compatible model version (larger download, ~920 MB)…",
  });
  await tryLoad("wasm", "q4");
}

function ensureLoaded() {
  loading ??= load().catch((err) => {
    loading = null;
    model = null;
    throw err;
  });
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
    ensureLoaded().catch((err) => post({ type: "error", message: errMsg(err) }));
  } else if (msg.type === "generate") {
    generate(msg).catch((err) => post({ type: "error", id: msg.id, message: errMsg(err) }));
  }
};

function errMsg(err: unknown) {
  return err instanceof Error ? err.message : String(err);
}
