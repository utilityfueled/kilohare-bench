import { describe, expect, it } from 'vitest';
import { longestDagPath, runBootstrap } from '../src/index.js';

describe('heavy-graph suite 3', () => {
  it('runs 48000-draw paired bootstrap A (3)', () => { expect(runBootstrap(30, 48000, 103)).toBeLessThan(0.9); });
  it('runs 48000-draw paired bootstrap B (3)', () => { expect(runBootstrap(30, 48000, 203)).toBeLessThan(0.9); });
  it('reproduces bootstrap identically (3)', () => { expect(runBootstrap(20, 8000, 3)).toBe(runBootstrap(20, 8000, 3)); });
  it('solves 300000-node DAG longest path A (3)', () => { expect(longestDagPath(300000, 4)).toBeGreaterThan(1000000); });
  it('solves 300000-node DAG longest path B (3)', () => { expect(longestDagPath(300000, 5)).toBeGreaterThan(1000000); });
  it('checks monotonicity of DAG lengths (3)', () => { expect(longestDagPath(80000, 3)).toBeGreaterThan(longestDagPath(40000, 3)); });
});
