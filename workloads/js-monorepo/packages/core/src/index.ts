import { createHash } from 'node:crypto';

/** Deterministic canonical JSON serialization with sorted keys. */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']';
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  return '{' + keys.map((k) => JSON.stringify(k) + ':' + canonicalJson(record[k])).join(',') + '}';
}

export function digestSha256(value: unknown): string {
  const bytes = typeof value === 'string' ? value : canonicalJson(value);
  return createHash('sha256').update(bytes).digest('hex');
}

export function nearestRankQuantile(samples: readonly number[], probability: number): number {
  if (samples.length === 0) throw new Error("Empty sample set");
  if (probability <= 0 || probability > 1) throw new Error("Invalid probability");
  const sorted = [...samples].sort((a, b) => a - b);
  const index = Math.ceil(probability * sorted.length) - 1;
  return sorted[index]!;
}

export function deterministicSequence(seed: number, length: number): number[] {
  let state = seed >>> 0;
  const out: number[] = [];
  for (let i = 0; i < length; i += 1) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    out.push(state);
  }
  return out;
}
