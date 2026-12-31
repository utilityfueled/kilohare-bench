import { z } from 'zod';
import { digestSha256 } from '@kilohare-bench/core';
import { solveCriticalPath } from '@kilohare-bench/engine';

export const benchmarkRecordSchema = z.strictObject({
  schemaVersion: z.literal(1),
  provider: z.enum(['github-hosted', 'blacksmith', 'coreload']),
  caseId: z.string().min(1).max(128),
  elapsedMs: z.number().int().positive(),
  jobs: z.array(z.strictObject({
    id: z.string().min(1).max(64),
    durationMs: z.number().int().nonnegative(),
    needs: z.array(z.string().min(1).max(64)),
  })).min(1),
});

export type BenchmarkRecord = z.infer<typeof benchmarkRecordSchema>;

export function validateAndSummarize(raw: unknown) {
  const parsed = benchmarkRecordSchema.parse(raw);
  const schedule = solveCriticalPath(parsed.jobs);
  return {
    provider: parsed.provider,
    caseId: parsed.caseId,
    criticalMs: schedule.totalMs,
    overheadMs: parsed.elapsedMs - schedule.totalMs,
    digest: digestSha256({ parsed, schedule }),
  };
}
