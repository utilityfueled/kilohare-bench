import { describe, expect, it } from 'vitest';
import { brotliRoundtrip, gzipRoundtrip } from '../src/index.js';

describe('heavy-compress suite 1', () => {
  it('roundtrips 16 MiB gzip payload A (1)', () => { expect(gzipRoundtrip(16777216, 2)).toBeGreaterThan(0); });
  it('roundtrips 16 MiB gzip payload B (1)', () => { expect(gzipRoundtrip(16777216, 3)).toBeGreaterThan(0); });
  it('roundtrips 6 MiB brotli payload A (1)', () => { expect(brotliRoundtrip(6291456, 4)).toBeGreaterThan(0); });
  it('roundtrips 6 MiB brotli payload B (1)', () => { expect(brotliRoundtrip(6291456, 5)).toBeGreaterThan(0); });
  it('verifies deterministic compressed sizes (1)', () => { expect(gzipRoundtrip(2097152, 1)).toBe(gzipRoundtrip(2097152, 1)); });
  it('roundtrips 6 MiB gzip payload C (1)', () => { expect(gzipRoundtrip(6291456, 6)).toBeGreaterThan(0); });
});
