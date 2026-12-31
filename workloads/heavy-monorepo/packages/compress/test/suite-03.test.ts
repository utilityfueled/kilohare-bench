import { describe, expect, it } from 'vitest';
import { brotliRoundtrip, gzipRoundtrip } from '../src/index.js';

describe('heavy-compress suite 3', () => {
  it('roundtrips 16 MiB gzip payload A (3)', () => { expect(gzipRoundtrip(16777216, 4)).toBeGreaterThan(0); });
  it('roundtrips 16 MiB gzip payload B (3)', () => { expect(gzipRoundtrip(16777216, 5)).toBeGreaterThan(0); });
  it('roundtrips 6 MiB brotli payload A (3)', () => { expect(brotliRoundtrip(6291456, 6)).toBeGreaterThan(0); });
  it('roundtrips 6 MiB brotli payload B (3)', () => { expect(brotliRoundtrip(6291456, 7)).toBeGreaterThan(0); });
  it('verifies deterministic compressed sizes (3)', () => { expect(gzipRoundtrip(2097152, 3)).toBe(gzipRoundtrip(2097152, 3)); });
  it('roundtrips 6 MiB gzip payload C (3)', () => { expect(gzipRoundtrip(6291456, 8)).toBeGreaterThan(0); });
});
