import { z } from 'zod';

export const jobEventSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id: z.string().min(4).max(64),
  provider: z.enum(['github-hosted', 'blacksmith', 'coreload']),
  elapsedMs: z.number().int().positive(),
  phases: z.array(z.strictObject({
    name: z.string().min(1).max(32),
    ms: z.number().int().nonnegative(),
  })).min(3).max(16),
  tags: z.record(z.string().min(1).max(24), z.string().max(64)),
});

export function validateBatch(count: number, offset: number): number {
  const providers = ['github-hosted', 'blacksmith', 'coreload'] as const;
  let totalMs = 0;
  for (let i = 0; i < count; i += 1) {
    const parsed = jobEventSchema.parse({
      schemaVersion: 1,
      id: `evt-${offset}-${i}`,
      provider: providers[(i + offset) % 3]!,
      elapsedMs: 10000 + i * 7,
      phases: [
        { name: 'queue', ms: 3000 + (i % 500) },
        { name: 'install', ms: 2000 + (i % 300) },
        { name: 'test', ms: 5000 + (i % 700) },
      ],
      tags: { region: "us-east", tier: "4vcpu", seq: String(i) },
    });
    totalMs += parsed.elapsedMs;
  }
  return totalMs;
}
