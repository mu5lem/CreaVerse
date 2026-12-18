// Which on-device model file to use, decided BEFORE anything is downloaded.
// Weights come from the Hugging Face repo below (with a mirror as a backup host); sizes are the
// exact byte counts of the files (checked against the repo listing), so progress and integrity
// checks do not need extra requests.

export const MODEL_ID = "onnx-community/Qwen3-0.6B-ONNX";

export interface ModelPlan {
  /** Where the model runs. */
  device: "webgpu" | "wasm";
  /** Transformers.js dtype name. */
  dtype: "q4f16" | "q8";
  /** File inside the repo. */
  file: string;
  /** Exact size in bytes. */
  bytes: number;
  label: "GPU" | "CPU";
}

export const PLANS: { gpu: ModelPlan; cpu: ModelPlan } = {
  // Smallest download. Needs a WebGPU adapter that supports 16-bit floats (shader-f16).
  gpu: {
    device: "webgpu",
    dtype: "q4f16",
    file: "onnx/model_q4f16.onnx",
    bytes: 569_789_750,
    label: "GPU",
  },
  // Works on any CPU/browser (8-bit weights, no 16-bit float support needed).
  cpu: {
    device: "wasm",
    dtype: "q8",
    file: "onnx/model_quantized.onnx",
    bytes: 617_687_575,
    label: "CPU",
  },
};

/**
 * Where the model files are downloaded from, in order. The second host is a public mirror of
 * Hugging Face, used only when the first one fails or stalls (some networks block or throttle it).
 */
export const MODEL_HOSTS = ["https://huggingface.co", "https://hf-mirror.com"] as const;

export const modelFileUrl = (plan: ModelPlan, host: string = MODEL_HOSTS[0]) =>
  `${host}/${MODEL_ID}/resolve/main/${plan.file}`;

/** Look at this device's GPU (no download) and pick the one model file that can run here. */
export async function detectPlan(): Promise<ModelPlan> {
  try {
    const gpu = (
      navigator as Navigator & {
        gpu?: { requestAdapter(): Promise<{ features?: { has(f: string): boolean } } | null> };
      }
    ).gpu;
    if (gpu) {
      const adapter = await gpu.requestAdapter();
      if (adapter?.features?.has("shader-f16")) return PLANS.gpu;
    }
  } catch {
    /* no usable GPU: use the CPU model */
  }
  return PLANS.cpu;
}
