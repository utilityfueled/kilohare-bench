import { describe, expect, it } from 'vitest';
import { deriveKeyHex, hmacChain, merkleBatch } from '../src/index.js';

describe('heavy-crypto suite 7', () => {
  it('derives deterministic key A for partition 7', () => { expect(deriveKeyHex('seed-a-7', 'salt-7', 320000)).toHaveLength(64); });
  it('derives deterministic key B for partition 7', () => { expect(deriveKeyHex('seed-b-7', 'salt-7', 320000)).toHaveLength(64); });
  it('builds 32768-leaf merkle tree for partition 7', () => { expect(merkleBatch('leaf-7', 32768)).toHaveLength(64); });
  it('verifies merkle determinism for partition 7', () => { expect(merkleBatch('det-7', 8192)).toBe(merkleBatch('det-7', 8192)); });
  it('executes 100000-round hmac chain A for partition 7', () => { expect(hmacChain('k1-7', 100000)).toHaveLength(64); });
  it('executes 100000-round hmac chain B for partition 7', () => { expect(hmacChain('k2-7', 100000)).toHaveLength(64); });
});
