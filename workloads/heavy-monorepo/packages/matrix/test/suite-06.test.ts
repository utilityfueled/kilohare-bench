import { describe, expect, it } from 'vitest';
import { matmulChecksum } from '../src/index.js';

describe('heavy-matrix suite 6', () => {
  it('multiplies 560x560 dense matrix A (6)', () => { expect(matmulChecksum(560, 16)).toBeGreaterThan(0); });
  it('multiplies 560x560 dense matrix B (6)', () => { expect(matmulChecksum(560, 26)).toBeGreaterThan(0); });
  it('multiplies 560x560 dense matrix C (6)', () => { expect(matmulChecksum(560, 36)).toBeGreaterThan(0); });
  it('checks exact floating determinism (6)', () => { expect(matmulChecksum(320, 6)).toBe(matmulChecksum(320, 6)); });
  it('scales output with dimension (6)', () => { expect(matmulChecksum(360, 6)).toBeGreaterThan(matmulChecksum(240, 6)); });
  it('multiplies 420x420 dense matrix D (6)', () => { expect(matmulChecksum(420, 46)).toBeGreaterThan(0); });
});
