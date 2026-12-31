import { describe, expect, it } from 'vitest';
import { matmulChecksum } from '../src/index.js';

describe('heavy-matrix suite 5', () => {
  it('multiplies 560x560 dense matrix A (5)', () => { expect(matmulChecksum(560, 15)).toBeGreaterThan(0); });
  it('multiplies 560x560 dense matrix B (5)', () => { expect(matmulChecksum(560, 25)).toBeGreaterThan(0); });
  it('multiplies 560x560 dense matrix C (5)', () => { expect(matmulChecksum(560, 35)).toBeGreaterThan(0); });
  it('checks exact floating determinism (5)', () => { expect(matmulChecksum(320, 5)).toBe(matmulChecksum(320, 5)); });
  it('scales output with dimension (5)', () => { expect(matmulChecksum(360, 5)).toBeGreaterThan(matmulChecksum(240, 5)); });
  it('multiplies 420x420 dense matrix D (5)', () => { expect(matmulChecksum(420, 45)).toBeGreaterThan(0); });
});
