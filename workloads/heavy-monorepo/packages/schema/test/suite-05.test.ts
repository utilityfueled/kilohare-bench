import { describe, expect, it } from 'vitest';
import { jobEventSchema, validateBatch } from '../src/index.js';

describe('heavy-schema suite 5', () => {
  it('validates 55000 strict records batch A (5)', () => { expect(validateBatch(55000, 500)).toBeGreaterThan(0); });
  it('validates 55000 strict records batch B (5)', () => { expect(validateBatch(55000, 1000)).toBeGreaterThan(0); });
  it('validates 55000 strict records batch C (5)', () => { expect(validateBatch(55000, 1500)).toBeGreaterThan(0); });
  it('is deterministic across repeated batches (5)', () => { expect(validateBatch(8000, 5)).toBe(validateBatch(8000, 5)); });
  it('rejects unknown keys strictly (5)', () => { expect(() => jobEventSchema.parse({ schemaVersion: 1, id: 'bad-1', provider: 'coreload', elapsedMs: 10, phases: [{ name: 'a', ms: 1 }, { name: 'b', ms: 1 }, { name: 'c', ms: 1 }], tags: {}, extra: 1 })).toThrow(); });
  it('validates 20000 strict records batch D (5)', () => { expect(validateBatch(20000, 2000)).toBeGreaterThan(0); });
});
