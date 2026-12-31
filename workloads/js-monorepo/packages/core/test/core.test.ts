import { describe, expect, it } from 'vitest';
import { canonicalJson, deterministicSequence, digestSha256, nearestRankQuantile } from '../src/index.js';

describe('@kilohare-bench/core canonicalization and quantiles', () => {
  it('serializes nested objects with stable key ordering', () => {
    expect(canonicalJson({ b: 2, a: { z: 1, m: [3, 2, 1] } })).toBe('{"a":{"m":[3,2,1],"z":1},"b":2}');
  });

  it('produces identical digests across reordered object literals', () => {
    const left = digestSha256({ x: 1, y: { k2: true, k1: "abc" } });
    const right = digestSha256({ y: { k1: "abc", k2: true }, x: 1 });
    expect(left).toBe(right);
    expect(left).toHaveLength(64);
  });

  it('computes exact nearest-rank p50 and p95 quantiles', () => {
    const data = Array.from({ length: 100 }, (_, i) => i + 1);
    expect(nearestRankQuantile(data, 0.5)).toBe(50);
    expect(nearestRankQuantile(data, 0.95)).toBe(95);
  });

  it('generates repeatable LCG streams and digests large batches', () => {
    const seqA = deterministicSequence(20261227, 4000);
    const seqB = deterministicSequence(20261227, 4000);
    expect(seqA).toEqual(seqB);
    expect(nearestRankQuantile(seqA, 0.95)).toBeGreaterThan(nearestRankQuantile(seqA, 0.5));
  });
});
