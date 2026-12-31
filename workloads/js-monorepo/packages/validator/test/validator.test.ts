import { describe, expect, it } from 'vitest';
import { validateAndSummarize } from '../src/index.js';

describe('@kilohare-bench/validator strict boundary validation', () => {
  it('accepts valid multi-provider records and computes queue overhead', () => {
    const summary = validateAndSummarize({
      schemaVersion: 1,
      provider: 'coreload',
      caseId: 'case-001',
      elapsedMs: 42000,
      jobs: [
        { id: 'build', durationMs: 25000, needs: [] },
        { id: 'test', durationMs: 14000, needs: ['build'] },
      ],
    });
    expect(summary.criticalMs).toBe(39000);
    expect(summary.overheadMs).toBe(3000);
    expect(summary.digest).toHaveLength(64);
  });

  it('rejects unknown fields and invalid providers strictly', () => {
    expect(() => validateAndSummarize({
      schemaVersion: 1,
      provider: 'unknown-cloud',
      caseId: 'c1',
      elapsedMs: 100,
      jobs: [{ id: 'j', durationMs: 50, needs: [] }],
    })).toThrow();
    expect(() => validateAndSummarize({
      schemaVersion: 1,
      provider: 'blacksmith',
      caseId: 'c1',
      elapsedMs: 100,
      jobs: [{ id: 'j', durationMs: 50, needs: [] }],
      extraField: true,
    })).toThrow();
  });

  it('validates 500 synthetic records deterministically', () => {
    const providers = ['github-hosted', 'blacksmith', 'coreload'] as const;
    const digests = new Set<string>();
    for (let i = 0; i < 500; i += 1) {
      const res = validateAndSummarize({
        schemaVersion: 1,
        provider: providers[i % 3]!,
        caseId: `batch-${i}`,
        elapsedMs: 20000 + i * 10,
        jobs: [
          { id: 'setup', durationMs: 5000, needs: [] },
          { id: 'compile', durationMs: 10000 + (i % 7) * 100, needs: ['setup'] },
        ],
      });
      digests.add(res.digest);
    }
    expect(digests.size).toBe(500);
  });
});
