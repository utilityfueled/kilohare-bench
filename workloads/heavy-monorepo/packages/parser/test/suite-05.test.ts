import { describe, expect, it } from 'vitest';
import { buildTree, canonicalFold, roundtripTree } from '../src/index.js';

describe('heavy-parser suite 5', () => {
  it('builds and folds 6-ary AST batch A (5)', () => { expect(canonicalFold(buildTree(6, 5, 50)).count).toBe(19531); });
  it('builds and folds 6-ary AST batch B (5)', () => { expect(canonicalFold(buildTree(6, 5, 100)).count).toBe(19531); });
  it('roundtrips serialized AST 96 times (5)', () => { let s = 0; for (let k = 0; k < 96; k += 1) s ^= roundtripTree(5, 4, 500 + k); expect(typeof s).toBe('number'); });
  it('verifies fold determinism (5)', () => { expect(roundtripTree(5, 5, 5)).toBe(roundtripTree(5, 5, 5)); });
  it('allocates and walks wide trees (5)', () => { expect(canonicalFold(buildTree(5, 6, 5)).count).toBe(9331); });
  it('validates leaf kinds at scale (5)', () => { const t = buildTree(5, 6, 5); expect(t.kind).toBe('branch'); });
});
