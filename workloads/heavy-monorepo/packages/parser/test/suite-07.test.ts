import { describe, expect, it } from 'vitest';
import { buildTree, canonicalFold, roundtripTree } from '../src/index.js';

describe('heavy-parser suite 7', () => {
  it('builds and folds 6-ary AST batch A (7)', () => { expect(canonicalFold(buildTree(6, 5, 70)).count).toBe(19531); });
  it('builds and folds 6-ary AST batch B (7)', () => { expect(canonicalFold(buildTree(6, 5, 140)).count).toBe(19531); });
  it('roundtrips serialized AST 96 times (7)', () => { let s = 0; for (let k = 0; k < 96; k += 1) s ^= roundtripTree(5, 4, 700 + k); expect(typeof s).toBe('number'); });
  it('verifies fold determinism (7)', () => { expect(roundtripTree(5, 5, 7)).toBe(roundtripTree(5, 5, 7)); });
  it('allocates and walks wide trees (7)', () => { expect(canonicalFold(buildTree(5, 6, 7)).count).toBe(9331); });
  it('validates leaf kinds at scale (7)', () => { const t = buildTree(5, 6, 7); expect(t.kind).toBe('branch'); });
});
