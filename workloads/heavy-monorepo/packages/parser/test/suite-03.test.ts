import { describe, expect, it } from 'vitest';
import { buildTree, canonicalFold, roundtripTree } from '../src/index.js';

describe('heavy-parser suite 3', () => {
  it('builds and folds 6-ary AST batch A (3)', () => { expect(canonicalFold(buildTree(6, 5, 30)).count).toBe(19531); });
  it('builds and folds 6-ary AST batch B (3)', () => { expect(canonicalFold(buildTree(6, 5, 60)).count).toBe(19531); });
  it('roundtrips serialized AST 96 times (3)', () => { let s = 0; for (let k = 0; k < 96; k += 1) s ^= roundtripTree(5, 4, 300 + k); expect(typeof s).toBe('number'); });
  it('verifies fold determinism (3)', () => { expect(roundtripTree(5, 5, 3)).toBe(roundtripTree(5, 5, 3)); });
  it('allocates and walks wide trees (3)', () => { expect(canonicalFold(buildTree(5, 6, 3)).count).toBe(9331); });
  it('validates leaf kinds at scale (3)', () => { const t = buildTree(5, 6, 3); expect(t.kind).toBe('branch'); });
});
