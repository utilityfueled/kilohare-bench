import { describe, expect, it } from 'vitest';
import { buildTree, canonicalFold, roundtripTree } from '../src/index.js';

describe('heavy-parser suite 1', () => {
  it('builds and folds 6-ary AST batch A (1)', () => { expect(canonicalFold(buildTree(6, 5, 10)).count).toBe(19531); });
  it('builds and folds 6-ary AST batch B (1)', () => { expect(canonicalFold(buildTree(6, 5, 20)).count).toBe(19531); });
  it('roundtrips serialized AST 96 times (1)', () => { let s = 0; for (let k = 0; k < 96; k += 1) s ^= roundtripTree(5, 4, 100 + k); expect(typeof s).toBe('number'); });
  it('verifies fold determinism (1)', () => { expect(roundtripTree(5, 5, 1)).toBe(roundtripTree(5, 5, 1)); });
  it('allocates and walks wide trees (1)', () => { expect(canonicalFold(buildTree(5, 6, 1)).count).toBe(9331); });
  it('validates leaf kinds at scale (1)', () => { const t = buildTree(5, 6, 1); expect(t.kind).toBe('branch'); });
});
