import { describe, expect, it } from 'vitest';
import { matmulChecksum } from '../src/index.js';

describe('heavy-matrix suite 4', () => {
  it('multiplies 560x560 dense matrix A (4)', () => { expect(matmulChecksum(560, 14)).toBeGreaterThan(0); });
  it('multiplies 560x560 dense matrix B (4)', () => { expect(matmulChecksum(560, 24)).toBeGreaterThan(0); });
  it('multiplies 560x560 dense matrix C (4)', () => { expect(matmulChecksum(560, 34)).toBeGreaterThan(0); });
  it('checks exact floating determinism (4)', () => { expect(matmulChecksum(320, 4)).toBe(matmulChecksum(320, 4)); });
  it('scales output with dimension (4)', () => { expect(matmulChecksum(360, 4)).toBeGreaterThan(matmulChecksum(240, 4)); });
  it('multiplies 420x420 dense matrix D (4)', () => { expect(matmulChecksum(420, 44)).toBeGreaterThan(0); });
});
