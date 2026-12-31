export function runBootstrap(blockCount: number, draws: number, seed: number): number {
  let state = seed >>> 0;
  const next = () => { state = (Math.imul(1664525, state) + 1013904223) >>> 0; return state / 4294967296; };
  const blocks = Array.from({ length: blockCount }, (_, b) =>
    Array.from({ length: 4 }, (_, k) => [8000 + b * 25 + k * 13, 10000 + b * 31 + k * 17] as const),
  );
  const ratios: number[] = [];
  for (let d = 0; d < draws; d += 1) {
    const a: number[] = [];
    const b: number[] = [];
    for (let i = 0; i < blockCount; i += 1) {
      const blk = blocks[Math.floor(next() * blockCount)]!;
      for (const [x, y] of blk) { a.push(x); b.push(y); }
    }
    a.sort((x, y) => x - y);
    b.sort((x, y) => x - y);
    const idx = Math.ceil(0.95 * a.length) - 1;
    ratios.push(a[idx]! / b[idx]!);
  }
  ratios.sort((x, y) => x - y);
  return ratios[Math.ceil(0.95 * ratios.length) - 1]!;
}

export function longestDagPath(nodeCount: number, seed: number): number {
  const dp = new Float64Array(nodeCount);
  let state = seed >>> 0;
  for (let i = 0; i < nodeCount; i += 1) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    const weight = 10 + (state % 90);
    let best = 0;
    const span = Math.min(i, 12);
    for (let j = 1; j <= span; j += 1) {
      if (dp[i - j]! > best) best = dp[i - j]!;
    }
    dp[i] = best + weight;
  }
  return dp[nodeCount - 1]!;
}
