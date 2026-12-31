import { brotliCompressSync, brotliDecompressSync, gunzipSync, gzipSync } from 'node:zlib';

export function makePayload(sizeBytes: number, seed: number): Buffer {
  const buf = Buffer.allocUnsafe(sizeBytes);
  let state = seed >>> 0;
  for (let i = 0; i < sizeBytes; i += 1) {
    if ((i & 31) === 0) state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    buf[i] = (state + i) & 0xff;
  }
  return buf;
}

export function gzipRoundtrip(sizeBytes: number, seed: number): number {
  const raw = makePayload(sizeBytes, seed);
  const zipped = gzipSync(raw, { level: 6 });
  const back = gunzipSync(zipped);
  if (!back.equals(raw)) throw new Error("gzip mismatch");
  return zipped.length;
}

export function brotliRoundtrip(sizeBytes: number, seed: number): number {
  const raw = makePayload(sizeBytes, seed);
  const zipped = brotliCompressSync(raw);
  const back = brotliDecompressSync(zipped);
  if (!back.equals(raw)) throw new Error("brotli mismatch");
  return zipped.length;
}
