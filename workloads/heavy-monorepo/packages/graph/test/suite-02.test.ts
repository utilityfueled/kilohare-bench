import { describe, expect, it } from 'vitest';
import { longestDagPath, runBootstrap } from '../src/index.js';

describe('heavy-graph suite 2', () => {
  it('runs 48000-draw paired bootstrap A (2)', () => { expect(runBootstrap(30, 48000, 102)).toBeLessThan(0.9); });
  it('runs 48000-draw paired bootstrap B (2)', () => { expect(runBootstrap(30, 48000, 202)).toBeLessThan(0.9); });
  it('reproduces bootstrap identically (2)', () => { expect(runBootstrap(20, 8000, 2)).toBe(runBootstrap(20, 8000, 2)); });
  it('solves 300000-node DAG longest path A (2)', () => { expect(longestDagPath(300000, 3)).toBeGreaterThan(1000000); });
  it('solves 300000-node DAG longest path B (2)', () => { expect(longestDagPath(300000, 4)).toBeGreaterThan(1000000); });
  it('checks monotonicity of DAG lengths (2)', () => { expect(longestDagPath(80000, 2)).toBeGreaterThan(longestDagPath(40000, 2)); });
});
