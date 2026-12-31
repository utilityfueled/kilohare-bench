import { describe, expect, it } from 'vitest';
import { deriveKeyHex, hmacChain, merkleBatch } from '../src/index.js';

describe('heavy-crypto suite 2', () => {
  it('derives deterministic key A for partition 2', () => { expect(deriveKeyHex('seed-a-2', 'salt-2', 320000)).toHaveLength(64); });
  it('derives deterministic key B for partition 2', () => { expect(deriveKeyHex('seed-b-2', 'salt-2', 320000)).toHaveLength(64); });
  it('builds 32768-leaf merkle tree for partition 2', () => { expect(merkleBatch('leaf-2', 32768)).toHaveLength(64); });
  it('verifies merkle determinism for partition 2', () => { expect(merkleBatch('det-2', 8192)).toBe(merkleBatch('det-2', 8192)); });
  it('executes 100000-round hmac chain A for partition 2', () => { expect(hmacChain('k1-2', 100000)).toHaveLength(64); });
  it('executes 100000-round hmac chain B for partition 2', () => { expect(hmacChain('k2-2', 100000)).toHaveLength(64); });
});
