// Resumable big-file download into the browser Cache.
// The file is fetched in pieces (HTTP Range) that are each saved as soon as they arrive. If the
// connection drops or the page reloads, the pieces already saved are reused on the next call.
// When every piece is present they are joined and stored under the file's own URL.

export interface ChunkedOptions {
  url: string;
  /** Exact size of the file in bytes (known in advance). */
  bytes: number;
  /** Cache that receives the finished file (where Transformers.js looks for it). */
  finalCache: string;
  /** Scratch cache for pieces; removed when the file is complete. */
  partsCache: string;
  /** Unique prefix for piece keys, e.g. the model variant. */
  partPrefix: string;
  chunkSize?: number;
  lanes?: number;
  onProgress?: (loaded: number, total: number) => void;
}

class RangeUnsupported extends Error {}

async function fetchChunk(url: string, start: number, end: number): Promise<ArrayBuffer> {
  let lastErr: unknown;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, { headers: { Range: `bytes=${start}-${end}` } });
      if (res.status === 200) throw new RangeUnsupported("Server ignored the range request.");
      if (res.status !== 206) throw new Error(`Download failed (HTTP ${res.status}).`);
      const buf = await res.arrayBuffer();
      if (buf.byteLength !== end - start + 1) throw new Error("Incomplete piece received.");
      return buf;
    } catch (err) {
      if (err instanceof RangeUnsupported) throw err;
      lastErr = err;
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("Network error while downloading.");
}

/** How many bytes of an unfinished download are already saved. */
export async function savedBytes(o: Pick<ChunkedOptions, "bytes" | "partsCache" | "chunkSize">) {
  const chunk = o.chunkSize ?? 16 * 1024 * 1024;
  if (typeof caches === "undefined" || !(await caches.has(o.partsCache))) return 0;
  const n = (await (await caches.open(o.partsCache)).keys()).length;
  return Math.min(n * chunk, o.bytes);
}

/**
 * Makes sure the file is stored. Returns true when it is, false when the server cannot do ranged
 * downloads (the caller may then use a normal, non-resumable download). Throws on network failure
 * after keeping all pieces received so far.
 */
export async function downloadToCache(o: ChunkedOptions): Promise<boolean> {
  if (typeof caches === "undefined") return false;
  const chunk = o.chunkSize ?? 16 * 1024 * 1024;
  const finalCache = await caches.open(o.finalCache);
  if (await finalCache.match(o.url)) return true;

  const parts = await caches.open(o.partsCache);
  const count = Math.ceil(o.bytes / chunk);
  const sizeOf = (i: number) => Math.min(chunk, o.bytes - i * chunk);
  const key = (i: number) => `https://parts.creaverse.invalid/${o.partPrefix}/${i}`;

  let loaded = 0;
  const missing: number[] = [];
  for (let i = 0; i < count; i++) {
    if (await parts.match(key(i))) loaded += sizeOf(i);
    else missing.push(i);
  }
  o.onProgress?.(loaded, o.bytes);

  let next = 0;
  let failure: unknown = null;
  await Promise.all(
    Array.from({ length: o.lanes ?? 3 }, async () => {
      while (!failure) {
        const i = missing[next++];
        if (i === undefined) return;
        const start = i * chunk;
        try {
          const buf = await fetchChunk(o.url, start, start + sizeOf(i) - 1);
          await parts.put(key(i), new Response(buf));
          loaded += buf.byteLength;
          o.onProgress?.(loaded, o.bytes);
        } catch (err) {
          failure = err;
        }
      }
    }),
  );
  if (failure) {
    if (failure instanceof RangeUnsupported) {
      await caches.delete(o.partsCache);
      return false;
    }
    throw failure;
  }

  const blobs: Blob[] = [];
  for (let i = 0; i < count; i++) {
    const r = await parts.match(key(i));
    if (!r) throw new Error("A downloaded piece went missing. Please try again.");
    blobs.push(await r.blob());
  }
  const whole = new Blob(blobs, { type: "application/octet-stream" });
  if (whole.size !== o.bytes) {
    await caches.delete(o.partsCache);
    throw new Error("The downloaded file was the wrong size. Please try again.");
  }
  await finalCache.put(
    o.url,
    new Response(whole, {
      status: 200,
      headers: { "Content-Length": String(o.bytes), "Content-Type": "application/octet-stream" },
    }),
  );
  await caches.delete(o.partsCache);
  return true;
}
