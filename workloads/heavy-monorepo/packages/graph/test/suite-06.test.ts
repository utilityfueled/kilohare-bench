import { describe, expect, it } from 'vitest';
import { longestDagPath, runBootstrap } from '../src/index.js';

describe('heavy-graph suite 6', () => {
  it('runs 48000-draw paired bootstrap A (6)', () => { expect(runBootstrap(30, 48000, 106)).toBeLessThan(0.9); });
  it('runs 48000-draw paired bootstrap B (6)', () => { expect(runBootstrap(30, 48000, 206)).toBeLessThan(0.9); });
  it('reproduces bootstrap identically (6)', () => { expect(runBootstrap(20, 8000, 6)).toBe(runBootstrap(20, 8000, 6)); });
  it('solves 300000-node DAG longest path A (6)', () => { expect(longestDagPath(300000, 7)).toBeGreaterThan(1000000); });
  it('solves 300000-node DAG longest path B (6)', () => { expect(longestDagPath(300000, 8)).toBeGreaterThan(1000000); });
  it('checks monotonicity of DAG lengths (6)', () => { expect(longestDagPath(80000, 6)).toBeGreaterThan(longestDagPath(40000, 6)); });
});
