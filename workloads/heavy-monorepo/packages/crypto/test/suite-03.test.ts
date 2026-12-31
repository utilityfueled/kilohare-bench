import { describe, expect, it } from 'vitest';
import { deriveKeyHex, hmacChain, merkleBatch } from '../src/index.js';

describe('heavy-crypto suite 3', () => {
  it('derives deterministic key A for partition 3', () => { expect(deriveKeyHex('seed-a-3', 'salt-3', 320000)).toHaveLength(64); });
  it('derives deterministic key B for partition 3', () => { expect(deriveKeyHex('seed-b-3', 'salt-3', 320000)).toHaveLength(64); });
  it('builds 32768-leaf merkle tree for partition 3', () => { expect(merkleBatch('leaf-3', 32768)).toHaveLength(64); });
  it('verifies merkle determinism for partition 3', () => { expect(merkleBatch('det-3', 8192)).toBe(merkleBatch('det-3', 8192)); });
  it('executes 100000-round hmac chain A for partition 3', () => { expect(hmacChain('k1-3', 100000)).toHaveLength(64); });
  it('executes 100000-round hmac chain B for partition 3', () => { expect(hmacChain('k2-3', 100000)).toHaveLength(64); });
});
