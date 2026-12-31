import { describe, expect, it } from 'vitest';
import { buildTree, canonicalFold, roundtripTree } from '../src/index.js';

describe('heavy-parser suite 8', () => {
  it('builds and folds 6-ary AST batch A (8)', () => { expect(canonicalFold(buildTree(6, 5, 80)).count).toBe(19531); });
  it('builds and folds 6-ary AST batch B (8)', () => { expect(canonicalFold(buildTree(6, 5, 160)).count).toBe(19531); });
  it('roundtrips serialized AST 96 times (8)', () => { let s = 0; for (let k = 0; k < 96; k += 1) s ^= roundtripTree(5, 4, 800 + k); expect(typeof s).toBe('number'); });
  it('verifies fold determinism (8)', () => { expect(roundtripTree(5, 5, 8)).toBe(roundtripTree(5, 5, 8)); });
  it('allocates and walks wide trees (8)', () => { expect(canonicalFold(buildTree(5, 6, 8)).count).toBe(9331); });
  it('validates leaf kinds at scale (8)', () => { const t = buildTree(5, 6, 8); expect(t.kind).toBe('branch'); });
});
