import { describe, expect, it } from 'vitest';
import { deriveKeyHex, hmacChain, merkleBatch } from '../src/index.js';

describe('heavy-crypto suite 8', () => {
  it('derives deterministic key A for partition 8', () => { expect(deriveKeyHex('seed-a-8', 'salt-8', 320000)).toHaveLength(64); });
  it('derives deterministic key B for partition 8', () => { expect(deriveKeyHex('seed-b-8', 'salt-8', 320000)).toHaveLength(64); });
  it('builds 32768-leaf merkle tree for partition 8', () => { expect(merkleBatch('leaf-8', 32768)).toHaveLength(64); });
  it('verifies merkle determinism for partition 8', () => { expect(merkleBatch('det-8', 8192)).toBe(merkleBatch('det-8', 8192)); });
  it('executes 100000-round hmac chain A for partition 8', () => { expect(hmacChain('k1-8', 100000)).toHaveLength(64); });
  it('executes 100000-round hmac chain B for partition 8', () => { expect(hmacChain('k2-8', 100000)).toHaveLength(64); });
});
