// Resumable big-file download into the browser Cache.
// The file is fetched in pieces (HTTP Range) that are each saved as soon as they arrive. If the
// connection drops or the page reloads, the pieces already saved are reused on the next call.
// Progress is reported while bytes arrive (not only when a piece is finished), and a connection
// that stops sending data is abandoned after STALL_MS so the caller can try another host.
// When every piece is present they are joined and stored under the file's own URL.

/** Size of one saved piece. Smaller pieces lose less work when a connection drops. */
export const CHUNK_BYTES = 8 * 1024 * 1024;
/** A piece that receives no data for this long is abandoned and retried. */
const STALL_MS = 25_000;
const ATTEMPTS = 6;

export interface ChunkedOptions {
  /** Where the bytes are fetched from. */
  url: string;
  /** Exact size of the file in bytes (known in advance). */
  bytes: number;
  /** Cache that receives the finished file (where Transformers.js looks for it). */
  finalCache: string;
  /** Key the finished file is stored under (defaults to `url`). */
  finalUrl?: string;
  /** Scratch cache for pieces; removed when the file is complete. */
  partsCache: string;
  /** Unique prefix for piece keys, e.g. the model variant. */
  partPrefix: string;
  lanes?: number;
  onProgress?: (loaded: number, total: number) => void;
}

class RangeUnsupported extends Error {}

// Piece keys carry the piece size, so pieces saved by an older piece size are never mixed in.
const prefixFor = (name: string) => `${name}-${CHUNK_BYTES / 1024 / 1024}m`;
const keyFor = (name: string, i: number) =>
  `https://parts.creaverse.invalid/${prefixFor(name)}/${i}`;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Fetches one piece. `onBytes` gets +n as data arrives and -n if the piece is finally given up.
 * If the connection drops part-way, the bytes already received are kept and the request continues
 * from where it stopped, so a flaky connection still makes steady progress.
 */
async function fetchChunk(
  url: string,
  start: number,
  end: number,
  onBytes: (n: number) => void,
): Promise<Uint8Array<ArrayBuffer>> {
  const want = end - start + 1;
  const out = new Uint8Array(want);
  let got = 0;
  let fails = 0; // consecutive attempts that made no progress
  let lastErr: unknown;
  while (got < want) {
    const ctl = new AbortController();
    let timer = setTimeout(() => ctl.abort(), STALL_MS);
    const bump = () => {
      clearTimeout(timer);
      timer = setTimeout(() => ctl.abort(), STALL_MS);
    };
    const before = got;
    try {
      const res = await fetch(url, {
        headers: { Range: `bytes=${start + got}-${end}` },
        signal: ctl.signal,
      });
      if (res.status === 200) {
        void res.body?.cancel();
        throw new RangeUnsupported("Server ignored the range request.");
      }
      if (res.status !== 206 || !res.body) throw new Error(`Download failed (HTTP ${res.status}).`);
      bump();
      const reader = res.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (got + value.byteLength > want) throw new Error("The server sent too much data.");
        out.set(value, got);
        got += value.byteLength;
        onBytes(value.byteLength);
        bump();
      }
      clearTimeout(timer);
      if (got < want) throw new Error("The connection closed early.");
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof RangeUnsupported) {
        onBytes(-got);
        throw err;
      }
      lastErr = ctl.signal.aborted ? new Error("The connection stalled.") : err;
      fails = got > before ? 0 : fails + 1;
      if (fails >= ATTEMPTS) {
        onBytes(-got);
        throw lastErr instanceof Error ? lastErr : new Error("Network error while downloading.");
      }
      await sleep(800 * Math.min(fails + 1, 5));
    }
  }
  return out;
}

/** How many bytes of an unfinished download are already saved. */
export async function savedBytes(o: Pick<ChunkedOptions, "bytes" | "partsCache" | "partPrefix">) {
  if (typeof caches === "undefined" || !(await caches.has(o.partsCache))) return 0;
  const marker = `/${prefixFor(o.partPrefix)}/`;
  const keys = await (await caches.open(o.partsCache)).keys();
  const n = keys.filter((r) => r.url.includes(marker)).length;
  return Math.min(n * CHUNK_BYTES, o.bytes);
}

/**
 * Makes sure the file is stored. Returns true when it is, false when the server cannot do ranged
 * downloads (the caller may then use a normal, non-resumable download). Throws on network failure
 * after keeping all pieces received so far.
 */
export async function downloadToCache(o: ChunkedOptions): Promise<boolean> {
  if (typeof caches === "undefined") return false;
  const finalUrl = o.finalUrl ?? o.url;
  const finalCache = await caches.open(o.finalCache);
  if (await finalCache.match(finalUrl)) return true;

  const parts = await caches.open(o.partsCache);
  // Free pieces left by an older piece size or another model file.
  const marker = `/${prefixFor(o.partPrefix)}/`;
  for (const req of await parts.keys()) {
    if (!req.url.includes(marker)) await parts.delete(req);
  }

  const count = Math.ceil(o.bytes / CHUNK_BYTES);
  const sizeOf = (i: number) => Math.min(CHUNK_BYTES, o.bytes - i * CHUNK_BYTES);

  let done = 0; // bytes in finished, saved pieces
  let inFlight = 0; // bytes received for pieces still being fetched
  const missing: number[] = [];
  for (let i = 0; i < count; i++) {
    if (await parts.match(keyFor(o.partPrefix, i))) done += sizeOf(i);
    else missing.push(i);
  }
  let lastReport = 0;
  const report = (force = false) => {
    const now = Date.now();
    if (!force && now - lastReport < 250) return;
    lastReport = now;
    o.onProgress?.(Math.min(o.bytes, done + inFlight), o.bytes);
  };
  report(true);

  let next = 0;
  let failure: unknown = null;
  await Promise.all(
    Array.from({ length: o.lanes ?? 3 }, async () => {
      while (!failure) {
        const i = missing[next++];
        if (i === undefined) return;
        const start = i * CHUNK_BYTES;
        try {
          const buf = await fetchChunk(o.url, start, start + sizeOf(i) - 1, (n) => {
            inFlight += n;
            report();
          });
          await parts.put(keyFor(o.partPrefix, i), new Response(buf));
          inFlight -= buf.byteLength;
          done += buf.byteLength;
          report(true);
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
    const r = await parts.match(keyFor(o.partPrefix, i));
    if (!r) throw new Error("A downloaded piece went missing. Please try again.");
    blobs.push(await r.blob());
  }
  const whole = new Blob(blobs, { type: "application/octet-stream" });
  if (whole.size !== o.bytes) {
    await caches.delete(o.partsCache);
    throw new Error("The downloaded file was the wrong size. Please try again.");
  }
  await finalCache.put(
    finalUrl,
    new Response(whole, {
      status: 200,
      headers: { "Content-Length": String(o.bytes), "Content-Type": "application/octet-stream" },
    }),
  );
  await caches.delete(o.partsCache);
  return true;
}
