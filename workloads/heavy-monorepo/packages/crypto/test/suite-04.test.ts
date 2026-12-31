import { describe, expect, it } from 'vitest';
import { deriveKeyHex, hmacChain, merkleBatch } from '../src/index.js';

describe('heavy-crypto suite 4', () => {
  it('derives deterministic key A for partition 4', () => { expect(deriveKeyHex('seed-a-4', 'salt-4', 320000)).toHaveLength(64); });
  it('derives deterministic key B for partition 4', () => { expect(deriveKeyHex('seed-b-4', 'salt-4', 320000)).toHaveLength(64); });
  it('builds 32768-leaf merkle tree for partition 4', () => { expect(merkleBatch('leaf-4', 32768)).toHaveLength(64); });
  it('verifies merkle determinism for partition 4', () => { expect(merkleBatch('det-4', 8192)).toBe(merkleBatch('det-4', 8192)); });
  it('executes 100000-round hmac chain A for partition 4', () => { expect(hmacChain('k1-4', 100000)).toHaveLength(64); });
  it('executes 100000-round hmac chain B for partition 4', () => { expect(hmacChain('k2-4', 100000)).toHaveLength(64); });
});
