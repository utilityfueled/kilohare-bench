import { describe, expect, it } from 'vitest';
import { matmulChecksum } from '../src/index.js';

describe('heavy-matrix suite 3', () => {
  it('multiplies 560x560 dense matrix A (3)', () => { expect(matmulChecksum(560, 13)).toBeGreaterThan(0); });
  it('multiplies 560x560 dense matrix B (3)', () => { expect(matmulChecksum(560, 23)).toBeGreaterThan(0); });
  it('multiplies 560x560 dense matrix C (3)', () => { expect(matmulChecksum(560, 33)).toBeGreaterThan(0); });
  it('checks exact floating determinism (3)', () => { expect(matmulChecksum(320, 3)).toBe(matmulChecksum(320, 3)); });
  it('scales output with dimension (3)', () => { expect(matmulChecksum(360, 3)).toBeGreaterThan(matmulChecksum(240, 3)); });
  it('multiplies 420x420 dense matrix D (3)', () => { expect(matmulChecksum(420, 43)).toBeGreaterThan(0); });
});
