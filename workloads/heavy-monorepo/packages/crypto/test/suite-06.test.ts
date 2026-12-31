import { describe, expect, it } from 'vitest';
import { deriveKeyHex, hmacChain, merkleBatch } from '../src/index.js';

describe('heavy-crypto suite 6', () => {
  it('derives deterministic key A for partition 6', () => { expect(deriveKeyHex('seed-a-6', 'salt-6', 320000)).toHaveLength(64); });
  it('derives deterministic key B for partition 6', () => { expect(deriveKeyHex('seed-b-6', 'salt-6', 320000)).toHaveLength(64); });
  it('builds 32768-leaf merkle tree for partition 6', () => { expect(merkleBatch('leaf-6', 32768)).toHaveLength(64); });
  it('verifies merkle determinism for partition 6', () => { expect(merkleBatch('det-6', 8192)).toBe(merkleBatch('det-6', 8192)); });
  it('executes 100000-round hmac chain A for partition 6', () => { expect(hmacChain('k1-6', 100000)).toHaveLength(64); });
  it('executes 100000-round hmac chain B for partition 6', () => { expect(hmacChain('k2-6', 100000)).toHaveLength(64); });
});
