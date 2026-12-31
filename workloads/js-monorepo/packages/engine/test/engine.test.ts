import { describe, expect, it } from 'vitest';
import { pairedBlockBootstrap, solveCriticalPath, type DagNode } from '../src/index.js';

describe('@kilohare-bench/engine DAG and bootstrap engine', () => {
  it('computes exact critical path across diamond workflow graphs', () => {
    const dag: DagNode[] = [
      { id: 'checkout', durationMs: 4000, needs: [] },
      { id: 'install', durationMs: 12000, needs: ['checkout'] },
      { id: 'build', durationMs: 28000, needs: ['install'] },
      { id: 'test', durationMs: 15000, needs: ['install'] },
      { id: 'package', durationMs: 5000, needs: ['build', 'test'] },
    ];
    const res = solveCriticalPath(dag);
    expect(res.totalMs).toBe(49000);
    expect(res.criticalPath).toEqual(['checkout', 'install', 'build', 'package']);
  });

  it('rejects cyclic DAG definitions', () => {
    expect(() => solveCriticalPath([{ id: 'a', durationMs: 1, needs: ['b'] }, { id: 'b', durationMs: 1, needs: ['a'] }])).toThrow(/Cycle/);
  });

  it('executes 2000 paired block bootstrap draws deterministically', () => {
    const blocks = Array.from({ length: 25 }, (_, b) =>
      Array.from({ length: 4 }, (_, i) => ({
        candidateMs: 8000 + b * 40 + i * 25,
        baselineMs: 10000 + b * 50 + i * 30,
      })),
    );
    const first = pairedBlockBootstrap(blocks, 2000);
    const second = pairedBlockBootstrap(blocks, 2000);
    expect(first).toEqual(second);
    expect(first.p95Ratio).toBeLessThan(0.82);
    expect(first.upperBound95).toBeLessThan(0.85);
  });
});
