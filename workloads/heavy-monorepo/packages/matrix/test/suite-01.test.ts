import { describe, expect, it } from 'vitest';
import { matmulChecksum } from '../src/index.js';

describe('heavy-matrix suite 1', () => {
  it('multiplies 560x560 dense matrix A (1)', () => { expect(matmulChecksum(560, 11)).toBeGreaterThan(0); });
  it('multiplies 560x560 dense matrix B (1)', () => { expect(matmulChecksum(560, 21)).toBeGreaterThan(0); });
  it('multiplies 560x560 dense matrix C (1)', () => { expect(matmulChecksum(560, 31)).toBeGreaterThan(0); });
  it('checks exact floating determinism (1)', () => { expect(matmulChecksum(320, 1)).toBe(matmulChecksum(320, 1)); });
  it('scales output with dimension (1)', () => { expect(matmulChecksum(360, 1)).toBeGreaterThan(matmulChecksum(240, 1)); });
  it('multiplies 420x420 dense matrix D (1)', () => { expect(matmulChecksum(420, 41)).toBeGreaterThan(0); });
});
