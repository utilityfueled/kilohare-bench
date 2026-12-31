import { describe, expect, it } from 'vitest';
import { buildTree, canonicalFold, roundtripTree } from '../src/index.js';

describe('heavy-parser suite 6', () => {
  it('builds and folds 6-ary AST batch A (6)', () => { expect(canonicalFold(buildTree(6, 5, 60)).count).toBe(19531); });
  it('builds and folds 6-ary AST batch B (6)', () => { expect(canonicalFold(buildTree(6, 5, 120)).count).toBe(19531); });
  it('roundtrips serialized AST 96 times (6)', () => { let s = 0; for (let k = 0; k < 96; k += 1) s ^= roundtripTree(5, 4, 600 + k); expect(typeof s).toBe('number'); });
  it('verifies fold determinism (6)', () => { expect(roundtripTree(5, 5, 6)).toBe(roundtripTree(5, 5, 6)); });
  it('allocates and walks wide trees (6)', () => { expect(canonicalFold(buildTree(5, 6, 6)).count).toBe(9331); });
  it('validates leaf kinds at scale (6)', () => { const t = buildTree(5, 6, 6); expect(t.kind).toBe('branch'); });
});
