import { describe, expect, it } from 'vitest';
import { brotliRoundtrip, gzipRoundtrip } from '../src/index.js';

describe('heavy-compress suite 5', () => {
  it('roundtrips 16 MiB gzip payload A (5)', () => { expect(gzipRoundtrip(16777216, 6)).toBeGreaterThan(0); });
  it('roundtrips 16 MiB gzip payload B (5)', () => { expect(gzipRoundtrip(16777216, 7)).toBeGreaterThan(0); });
  it('roundtrips 6 MiB brotli payload A (5)', () => { expect(brotliRoundtrip(6291456, 8)).toBeGreaterThan(0); });
  it('roundtrips 6 MiB brotli payload B (5)', () => { expect(brotliRoundtrip(6291456, 9)).toBeGreaterThan(0); });
  it('verifies deterministic compressed sizes (5)', () => { expect(gzipRoundtrip(2097152, 5)).toBe(gzipRoundtrip(2097152, 5)); });
  it('roundtrips 6 MiB gzip payload C (5)', () => { expect(gzipRoundtrip(6291456, 10)).toBeGreaterThan(0); });
});
