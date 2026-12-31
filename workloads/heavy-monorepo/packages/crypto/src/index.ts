import { createHash, createHmac, pbkdf2Sync } from 'node:crypto';

export function deriveKeyHex(seed: string, salt: string, iterations = 12000): string {
  return pbkdf2Sync(seed, salt, iterations, 32, 'sha256').toString('hex');
}

export function merkleBatch(prefix: string, leaves: number): string {
  let layer: Buffer[] = [];
  for (let i = 0; i < leaves; i += 1) {
    layer.push(createHash('sha256').update(`${prefix}:${i}`).digest());
  }
  while (layer.length > 1) {
    const next: Buffer[] = [];
    for (let i = 0; i < layer.length; i += 2) {
      const left = layer[i]!;
      const right = layer[i + 1] ?? left;
      next.push(createHash('sha256').update(left).update(right).digest());
    }
    layer = next;
  }
  return layer[0]!.toString('hex');
}

export function hmacChain(secret: string, rounds: number): string {
  let cur = secret;
  for (let i = 0; i < rounds; i += 1) {
    cur = createHmac('sha256', secret).update(cur).digest('hex');
  }
  return cur;
}
