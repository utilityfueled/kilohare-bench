import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join } from 'node:path';

const ASSETS_DIR = join(process.cwd(), 'assets');

function assetsDigest() {
  const hash = createHash('sha256');
  const names = readdirSync(ASSETS_DIR).sort();
  for (const name of names) {
    hash.update(name);
    hash.update(readFileSync(join(ASSETS_DIR, name)));
  }
  return { count: names.length, sha256: hash.digest('hex') };
}

const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://127.0.0.1:8080');
  res.setHeader('content-type', 'application/json');
  if (url.pathname === '/health') {
    res.end(JSON.stringify({ ok: true, service: 'kilohare-bench-svc' }));
    return;
  }
  if (url.pathname === '/assets') {
    res.end(JSON.stringify(assetsDigest()));
    return;
  }
  if (url.pathname === '/compute') {
    const input = url.searchParams.get('input') ?? 'default';
    const rounds = Math.min(5000, Math.max(1, Number(url.searchParams.get('rounds') ?? 500)));
    let digest = input;
    for (let i = 0; i < rounds; i += 1) {
      digest = createHash('sha256').update(digest).digest('hex');
    }
    res.end(JSON.stringify({ input, rounds, digest }));
    return;
  }
  res.statusCode = 404;
  res.end(JSON.stringify({ error: 'not_found' }));
});

server.listen(8080, '0.0.0.0', () => {
  console.log('kilohare-bench-svc listening on :8080');
});
