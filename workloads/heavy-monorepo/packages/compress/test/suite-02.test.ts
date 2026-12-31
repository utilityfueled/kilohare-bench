import { describe, expect, it } from 'vitest';
import { brotliRoundtrip, gzipRoundtrip } from '../src/index.js';

describe('heavy-compress suite 2', () => {
  it('roundtrips 16 MiB gzip payload A (2)', () => { expect(gzipRoundtrip(16777216, 3)).toBeGreaterThan(0); });
  it('roundtrips 16 MiB gzip payload B (2)', () => { expect(gzipRoundtrip(16777216, 4)).toBeGreaterThan(0); });
  it('roundtrips 6 MiB brotli payload A (2)', () => { expect(brotliRoundtrip(6291456, 5)).toBeGreaterThan(0); });
  it('roundtrips 6 MiB brotli payload B (2)', () => { expect(brotliRoundtrip(6291456, 6)).toBeGreaterThan(0); });
  it('verifies deterministic compressed sizes (2)', () => { expect(gzipRoundtrip(2097152, 2)).toBe(gzipRoundtrip(2097152, 2)); });
  it('roundtrips 6 MiB gzip payload C (2)', () => { expect(gzipRoundtrip(6291456, 7)).toBeGreaterThan(0); });
});
