import { describe, expect, it } from 'vitest';
import { matmulChecksum } from '../src/index.js';

describe('heavy-matrix suite 2', () => {
  it('multiplies 560x560 dense matrix A (2)', () => { expect(matmulChecksum(560, 12)).toBeGreaterThan(0); });
  it('multiplies 560x560 dense matrix B (2)', () => { expect(matmulChecksum(560, 22)).toBeGreaterThan(0); });
  it('multiplies 560x560 dense matrix C (2)', () => { expect(matmulChecksum(560, 32)).toBeGreaterThan(0); });
  it('checks exact floating determinism (2)', () => { expect(matmulChecksum(320, 2)).toBe(matmulChecksum(320, 2)); });
  it('scales output with dimension (2)', () => { expect(matmulChecksum(360, 2)).toBeGreaterThan(matmulChecksum(240, 2)); });
  it('multiplies 420x420 dense matrix D (2)', () => { expect(matmulChecksum(420, 42)).toBeGreaterThan(0); });
});
