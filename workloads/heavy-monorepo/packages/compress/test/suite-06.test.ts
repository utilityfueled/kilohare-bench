import { describe, expect, it } from 'vitest';
import { brotliRoundtrip, gzipRoundtrip } from '../src/index.js';

describe('heavy-compress suite 6', () => {
  it('roundtrips 16 MiB gzip payload A (6)', () => { expect(gzipRoundtrip(16777216, 7)).toBeGreaterThan(0); });
  it('roundtrips 16 MiB gzip payload B (6)', () => { expect(gzipRoundtrip(16777216, 8)).toBeGreaterThan(0); });
  it('roundtrips 6 MiB brotli payload A (6)', () => { expect(brotliRoundtrip(6291456, 9)).toBeGreaterThan(0); });
  it('roundtrips 6 MiB brotli payload B (6)', () => { expect(brotliRoundtrip(6291456, 10)).toBeGreaterThan(0); });
  it('verifies deterministic compressed sizes (6)', () => { expect(gzipRoundtrip(2097152, 6)).toBe(gzipRoundtrip(2097152, 6)); });
  it('roundtrips 6 MiB gzip payload C (6)', () => { expect(gzipRoundtrip(6291456, 11)).toBeGreaterThan(0); });
});
