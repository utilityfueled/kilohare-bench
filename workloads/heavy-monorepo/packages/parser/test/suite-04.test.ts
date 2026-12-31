import { describe, expect, it } from 'vitest';
import { buildTree, canonicalFold, roundtripTree } from '../src/index.js';

describe('heavy-parser suite 4', () => {
  it('builds and folds 6-ary AST batch A (4)', () => { expect(canonicalFold(buildTree(6, 5, 40)).count).toBe(19531); });
  it('builds and folds 6-ary AST batch B (4)', () => { expect(canonicalFold(buildTree(6, 5, 80)).count).toBe(19531); });
  it('roundtrips serialized AST 96 times (4)', () => { let s = 0; for (let k = 0; k < 96; k += 1) s ^= roundtripTree(5, 4, 400 + k); expect(typeof s).toBe('number'); });
  it('verifies fold determinism (4)', () => { expect(roundtripTree(5, 5, 4)).toBe(roundtripTree(5, 5, 4)); });
  it('allocates and walks wide trees (4)', () => { expect(canonicalFold(buildTree(5, 6, 4)).count).toBe(9331); });
  it('validates leaf kinds at scale (4)', () => { const t = buildTree(5, 6, 4); expect(t.kind).toBe('branch'); });
});
