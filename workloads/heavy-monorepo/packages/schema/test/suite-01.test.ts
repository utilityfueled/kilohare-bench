import { describe, expect, it } from 'vitest';
import { jobEventSchema, validateBatch } from '../src/index.js';

describe('heavy-schema suite 1', () => {
  it('validates 55000 strict records batch A (1)', () => { expect(validateBatch(55000, 100)).toBeGreaterThan(0); });
  it('validates 55000 strict records batch B (1)', () => { expect(validateBatch(55000, 200)).toBeGreaterThan(0); });
  it('validates 55000 strict records batch C (1)', () => { expect(validateBatch(55000, 300)).toBeGreaterThan(0); });
  it('is deterministic across repeated batches (1)', () => { expect(validateBatch(8000, 1)).toBe(validateBatch(8000, 1)); });
  it('rejects unknown keys strictly (1)', () => { expect(() => jobEventSchema.parse({ schemaVersion: 1, id: 'bad-1', provider: 'coreload', elapsedMs: 10, phases: [{ name: 'a', ms: 1 }, { name: 'b', ms: 1 }, { name: 'c', ms: 1 }], tags: {}, extra: 1 })).toThrow(); });
  it('validates 20000 strict records batch D (1)', () => { expect(validateBatch(20000, 400)).toBeGreaterThan(0); });
});
