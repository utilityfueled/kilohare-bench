import { describe, expect, it } from 'vitest';
import { jobEventSchema, validateBatch } from '../src/index.js';

describe('heavy-schema suite 6', () => {
  it('validates 55000 strict records batch A (6)', () => { expect(validateBatch(55000, 600)).toBeGreaterThan(0); });
  it('validates 55000 strict records batch B (6)', () => { expect(validateBatch(55000, 1200)).toBeGreaterThan(0); });
  it('validates 55000 strict records batch C (6)', () => { expect(validateBatch(55000, 1800)).toBeGreaterThan(0); });
  it('is deterministic across repeated batches (6)', () => { expect(validateBatch(8000, 6)).toBe(validateBatch(8000, 6)); });
  it('rejects unknown keys strictly (6)', () => { expect(() => jobEventSchema.parse({ schemaVersion: 1, id: 'bad-1', provider: 'coreload', elapsedMs: 10, phases: [{ name: 'a', ms: 1 }, { name: 'b', ms: 1 }, { name: 'c', ms: 1 }], tags: {}, extra: 1 })).toThrow(); });
  it('validates 20000 strict records batch D (6)', () => { expect(validateBatch(20000, 2400)).toBeGreaterThan(0); });
});
