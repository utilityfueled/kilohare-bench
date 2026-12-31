import { deterministicSequence, digestSha256, nearestRankQuantile } from '@kilohare-bench/core';

export interface DagNode {
  readonly id: string;
  readonly durationMs: number;
  readonly needs: readonly string[];
}

export interface ScheduleResult {
  readonly totalMs: number;
  readonly criticalPath: readonly string[];
  readonly finishes: Readonly<Record<string, number>>;
}

/** Compute topological critical path and finish times for a workflow DAG. */
export function solveCriticalPath(nodes: readonly DagNode[]): ScheduleResult {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const finishes = new Map<string, { ms: number; path: string[] }>();
  const visiting = new Set<string>();

  function visit(id: string): { ms: number; path: string[] } {
    const cached = finishes.get(id);
    if (cached) return cached;
    if (visiting.has(id)) throw new Error(`Cycle detected at ${id}`);
    const node = byId.get(id);
    if (!node) throw new Error(`Missing node ${id}`);
    visiting.add(id);
    let bestParent: { ms: number; path: string[] } = { ms: 0, path: [] };
    for (const dep of node.needs) {
      const depRes = visit(dep);
      if (depRes.ms > bestParent.ms) bestParent = depRes;
    }
    visiting.delete(id);
    const res = { ms: bestParent.ms + node.durationMs, path: [...bestParent.path, id] };
    finishes.set(id, res);
    return res;
  }

  let overall: { ms: number; path: string[] } = { ms: 0, path: [] };
  for (const node of nodes) {
    const res = visit(node.id);
    if (res.ms > overall.ms) overall = res;
  }
  const finishMap: Record<string, number> = {};
  for (const [id, r] of finishes.entries()) finishMap[id] = r.ms;
  return { totalMs: overall.ms, criticalPath: overall.path, finishes: finishMap };
}

/** Run paired block bootstrap ratio resampling matching reference semantics. */
export function pairedBlockBootstrap(
  blocks: readonly { candidateMs: number; baselineMs: number }[][],
  draws: number,
  seed = 20261227,
): { p95Ratio: number; upperBound95: number; digest: string } {
  const allCand = blocks.flatMap((b) => b.map((x) => x.candidateMs));
  const allBase = blocks.flatMap((b) => b.map((x) => x.baselineMs));
  const p95Ratio = nearestRankQuantile(allCand, 0.95) / nearestRankQuantile(allBase, 0.95);
  const stream = deterministicSequence(seed, draws * blocks.length);
  const ratios: number[] = [];
  let cursor = 0;
  for (let d = 0; d < draws; d += 1) {
    const cand: number[] = [];
    const base: number[] = [];
    for (let i = 0; i < blocks.length; i += 1) {
      const idx = Math.floor((stream[cursor++]! / 4294967296) * blocks.length);
      for (const pair of blocks[idx]!) {
        cand.push(pair.candidateMs);
        base.push(pair.baselineMs);
      }
    }
    ratios.push(nearestRankQuantile(cand, 0.95) / nearestRankQuantile(base, 0.95));
  }
  const upperBound95 = nearestRankQuantile(ratios, 0.95);
  return { p95Ratio, upperBound95, digest: digestSha256({ p95Ratio, upperBound95 }) };
}
