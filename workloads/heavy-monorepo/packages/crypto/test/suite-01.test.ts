import { describe, expect, it } from 'vitest';
import { deriveKeyHex, hmacChain, merkleBatch } from '../src/index.js';

describe('heavy-crypto suite 1', () => {
  it('derives deterministic key A for partition 1', () => { expect(deriveKeyHex('seed-a-1', 'salt-1', 320000)).toHaveLength(64); });
  it('derives deterministic key B for partition 1', () => { expect(deriveKeyHex('seed-b-1', 'salt-1', 320000)).toHaveLength(64); });
  it('builds 32768-leaf merkle tree for partition 1', () => { expect(merkleBatch('leaf-1', 32768)).toHaveLength(64); });
  it('verifies merkle determinism for partition 1', () => { expect(merkleBatch('det-1', 8192)).toBe(merkleBatch('det-1', 8192)); });
  it('executes 100000-round hmac chain A for partition 1', () => { expect(hmacChain('k1-1', 100000)).toHaveLength(64); });
  it('executes 100000-round hmac chain B for partition 1', () => { expect(hmacChain('k2-1', 100000)).toHaveLength(64); });
});
