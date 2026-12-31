import { describe, expect, it } from 'vitest';
import { longestDagPath, runBootstrap } from '../src/index.js';

describe('heavy-graph suite 4', () => {
  it('runs 48000-draw paired bootstrap A (4)', () => { expect(runBootstrap(30, 48000, 104)).toBeLessThan(0.9); });
  it('runs 48000-draw paired bootstrap B (4)', () => { expect(runBootstrap(30, 48000, 204)).toBeLessThan(0.9); });
  it('reproduces bootstrap identically (4)', () => { expect(runBootstrap(20, 8000, 4)).toBe(runBootstrap(20, 8000, 4)); });
  it('solves 300000-node DAG longest path A (4)', () => { expect(longestDagPath(300000, 5)).toBeGreaterThan(1000000); });
  it('solves 300000-node DAG longest path B (4)', () => { expect(longestDagPath(300000, 6)).toBeGreaterThan(1000000); });
  it('checks monotonicity of DAG lengths (4)', () => { expect(longestDagPath(80000, 4)).toBeGreaterThan(longestDagPath(40000, 4)); });
});
