import { describe, expect, it } from 'vitest';
import { longestDagPath, runBootstrap } from '../src/index.js';

describe('heavy-graph suite 5', () => {
  it('runs 48000-draw paired bootstrap A (5)', () => { expect(runBootstrap(30, 48000, 105)).toBeLessThan(0.9); });
  it('runs 48000-draw paired bootstrap B (5)', () => { expect(runBootstrap(30, 48000, 205)).toBeLessThan(0.9); });
  it('reproduces bootstrap identically (5)', () => { expect(runBootstrap(20, 8000, 5)).toBe(runBootstrap(20, 8000, 5)); });
  it('solves 300000-node DAG longest path A (5)', () => { expect(longestDagPath(300000, 6)).toBeGreaterThan(1000000); });
  it('solves 300000-node DAG longest path B (5)', () => { expect(longestDagPath(300000, 7)).toBeGreaterThan(1000000); });
  it('checks monotonicity of DAG lengths (5)', () => { expect(longestDagPath(80000, 5)).toBeGreaterThan(longestDagPath(40000, 5)); });
});
