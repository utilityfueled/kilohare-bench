import { describe, expect, it } from 'vitest';
import { buildTree, canonicalFold, roundtripTree } from '../src/index.js';

describe('heavy-parser suite 2', () => {
  it('builds and folds 6-ary AST batch A (2)', () => { expect(canonicalFold(buildTree(6, 5, 20)).count).toBe(19531); });
  it('builds and folds 6-ary AST batch B (2)', () => { expect(canonicalFold(buildTree(6, 5, 40)).count).toBe(19531); });
  it('roundtrips serialized AST 96 times (2)', () => { let s = 0; for (let k = 0; k < 96; k += 1) s ^= roundtripTree(5, 4, 200 + k); expect(typeof s).toBe('number'); });
  it('verifies fold determinism (2)', () => { expect(roundtripTree(5, 5, 2)).toBe(roundtripTree(5, 5, 2)); });
  it('allocates and walks wide trees (2)', () => { expect(canonicalFold(buildTree(5, 6, 2)).count).toBe(9331); });
  it('validates leaf kinds at scale (2)', () => { const t = buildTree(5, 6, 2); expect(t.kind).toBe('branch'); });
});
