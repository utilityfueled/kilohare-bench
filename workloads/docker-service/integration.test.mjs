#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const [baseUrl, outPath] = process.argv.slice(2);
if (!baseUrl || !outPath) {
  throw new Error('Usage: integration.test.mjs <base-url> <output.json>');
}

async function waitForHealth(attempts = 40) {
  for (let i = 0; i < attempts; i += 1) {
    try {
      const res = await fetch(baseUrl + '/health');
      if (res.ok) return;
    } catch {
      // Container still booting.
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('Container health endpoint did not become ready');
}

function sha256(text) {
  return createHash('sha256').update(text).digest('hex');
}

await waitForHealth();

const specs = [
  { name: 'health', path: '/health', expectStatus: 200 },
  { name: 'assets', path: '/assets', expectStatus: 200 },
  { name: 'not-found', path: '/missing', expectStatus: 404 },
  ...Array.from({ length: 12 }, (_, i) => ({
    name: 'compute-' + String(i + 1).padStart(2, '0'),
    path: '/compute?input=kilohare-case-' + i + '&rounds=' + (250 + i * 50),
    expectStatus: 200,
  })),
];

const checks = [];
let allOk = true;
for (const spec of specs) {
  const res = await fetch(baseUrl + spec.path);
  const body = await res.text();
  const ok = res.status === spec.expectStatus && body.length > 0;
  if (!ok) allOk = false;
  checks.push({
    name: spec.name,
    status: res.status,
    ok,
    bodySha256: sha256(body),
  });
}

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify({ schemaVersion: 1, ok: allOk, checks }, null, 2) + '\n');
if (!allOk) process.exitCode = 1;
