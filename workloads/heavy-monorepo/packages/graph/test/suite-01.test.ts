import { describe, expect, it } from 'vitest';
import { longestDagPath, runBootstrap } from '../src/index.js';

describe('heavy-graph suite 1', () => {
  it('runs 48000-draw paired bootstrap A (1)', () => { expect(runBootstrap(30, 48000, 101)).toBeLessThan(0.9); });
  it('runs 48000-draw paired bootstrap B (1)', () => { expect(runBootstrap(30, 48000, 201)).toBeLessThan(0.9); });
  it('reproduces bootstrap identically (1)', () => { expect(runBootstrap(20, 8000, 1)).toBe(runBootstrap(20, 8000, 1)); });
  it('solves 300000-node DAG longest path A (1)', () => { expect(longestDagPath(300000, 2)).toBeGreaterThan(1000000); });
  it('solves 300000-node DAG longest path B (1)', () => { expect(longestDagPath(300000, 3)).toBeGreaterThan(1000000); });
  it('checks monotonicity of DAG lengths (1)', () => { expect(longestDagPath(80000, 1)).toBeGreaterThan(longestDagPath(40000, 1)); });
});
