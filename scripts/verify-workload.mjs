#!/usr/bin/env node
// Standalone, zero-dependency cryptographic work-equivalence verifier for all 3 public workloads.
// Compatible with Node 18+ so it runs reliably across GitHub-hosted, Blacksmith, and Coreload.
// Usage: node verify-workload.mjs <js-tests|js-build|rust-ci|docker-ci> <output.json>

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

function sha256(bytesOrText) {
  return createHash('sha256').update(bytesOrText).digest('hex');
}

function canonical(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  const keys = Object.keys(value).sort();
  return '{' + keys.map((k) => JSON.stringify(k) + ':' + canonical(value[k])).join(',') + '}';
}

function walkFiles(dir, rootDir = dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  )) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, rootDir));
    else if (entry.isFile()) out.push(relative(rootDir, full).replace(/\\/g, '/'));
  }
  return out;
}

/** Generic multi-package Vitest + V8 coverage equivalence verifier. */
function verifyVitestPackages(repoRoot, workloadName, relPackagesDir, packages) {
  const base = join(repoRoot, relPackagesDir);
  const summary = [];
  const issues = [];
  let totalAssertions = 0;

  for (const pkg of packages) {
    const pkgDir = join(base, pkg);
    const vitestPath = join(pkgDir, 'reports/vitest.json');
    const covPath = join(pkgDir, 'reports/coverage/coverage-final.json');
    if (!existsSync(vitestPath)) {
      issues.push(`MISSING_VITEST_JSON:${pkg}`);
      continue;
    }
    if (!existsSync(covPath)) {
      issues.push(`MISSING_COVERAGE_JSON:${pkg}`);
      continue;
    }
    const vitest = JSON.parse(readFileSync(vitestPath, 'utf8'));
    const coverage = JSON.parse(readFileSync(covPath, 'utf8'));
    if (vitest.success !== true) issues.push(`VITEST_FAILED:${pkg}`);
    if (vitest.numFailedTests !== 0 || vitest.numFailedTestSuites !== 0) {
      issues.push(`FAILED_TESTS:${pkg}:${vitest.numFailedTests}`);
    }
    if (vitest.numPendingTests !== 0 || vitest.numTodoTests !== 0) {
      issues.push(`SKIPPED_OR_TODO:${pkg}`);
    }

    const assertions = [];
    for (const suite of vitest.testResults ?? []) {
      const relFile = relative(pkgDir, suite.name ?? '').replace(/\\/g, '/');
      for (const a of suite.assertionResults ?? []) {
        assertions.push({
          file: relFile,
          fullName: a.fullName,
          status: a.status,
        });
      }
    }
    assertions.sort((a, b) =>
      `${a.file}:${a.fullName}:${a.status}`.localeCompare(`${b.file}:${b.fullName}:${b.status}`),
    );
    totalAssertions += assertions.length;
    if (assertions.length === 0) issues.push(`ZERO_ASSERTIONS:${pkg}`);

    const normalizedCov = {};
    for (const [absFile, entry] of Object.entries(coverage)) {
      const rel = relative(pkgDir, absFile).replace(/\\/g, '/');
      normalizedCov[rel] = {
        s: entry.s ?? {},
        f: entry.f ?? {},
        b: entry.b ?? {},
      };
    }
    summary.push({
      package: pkg,
      assertionCount: assertions.length,
      assertionsSha256: sha256(canonical(assertions)),
      coverageFiles: Object.keys(normalizedCov).sort(),
      coverageSha256: sha256(canonical(normalizedCov)),
    });
  }

  const ok = issues.length === 0 && summary.length === packages.length && totalAssertions > 0;
  return {
    schemaVersion: 1,
    workload: workloadName,
    ok,
    totalAssertions,
    packages: summary,
    issues,
    digestSha256: ok ? sha256(canonical(summary)) : null,
  };
}

/** Verify all 3 Vitest suites in js-monorepo. */
export function verifyJsTests(repoRoot) {
  return verifyVitestPackages(repoRoot, 'js-tests', 'workloads/js-monorepo/packages', [
    'core',
    'engine',
    'validator',
  ]);
}

/** Verify all 6 Vitest suites in heavy-monorepo. */
export function verifyHeavyTests(repoRoot) {
  return verifyVitestPackages(repoRoot, 'heavy-tests', 'workloads/heavy-monorepo/packages', [
    'crypto',
    'parser',
    'graph',
    'matrix',
    'schema',
    'compress',
  ]);
}

/** Verify compiled TypeScript packages and Next.js static export HTML/assets. */
export function verifyJsBuild(repoRoot) {
  const base = join(repoRoot, 'workloads/js-monorepo');
  const issues = [];
  const artifacts = [];

  for (const pkg of ['core', 'engine', 'validator']) {
    const distDir = join(base, 'packages', pkg, 'dist');
    const files = walkFiles(distDir);
    if (files.length === 0) {
      issues.push(`MISSING_DIST:${pkg}`);
      continue;
    }
    const entries = files.map((f) => ({
      file: `packages/${pkg}/dist/${f}`,
      sha256: sha256(readFileSync(join(distDir, f))),
    }));
    artifacts.push(...entries);
  }

  const webOut = join(base, 'apps/web/out');
  const indexHtml = join(webOut, 'index.html');
  if (!existsSync(indexHtml)) {
    issues.push('MISSING_NEXT_STATIC_EXPORT');
  } else {
    const outFiles = walkFiles(webOut);
    // Hash all static HTML and root outputs; Next chunk names may carry content hashes,
    // so sorting relative paths + bytes gives exact deterministic equivalence across Linux runners.
    const htmlFiles = outFiles.filter((f) => f.endsWith('.html') || f.endsWith('.txt'));
    if (htmlFiles.length === 0) issues.push('EMPTY_NEXT_EXPORT');
    for (const f of htmlFiles) {
      artifacts.push({
        file: `apps/web/out/${f}`,
        sha256: sha256(readFileSync(join(webOut, f))),
      });
    }
    artifacts.push({
      file: 'apps/web/out/_file_count',
      count: outFiles.length,
    });
  }

  const ok = issues.length === 0 && artifacts.length > 0;
  return {
    schemaVersion: 1,
    workload: 'js-build',
    ok,
    artifactCount: artifacts.length,
    issues,
    digestSha256: ok ? sha256(canonical(artifacts)) : null,
  };
}

/** Verify compiled Rust workspace tests and deterministic bench-cli execution output. */
export function verifyRustCi(repoRoot) {
  const logPath = join(repoRoot, '.kilohare-telemetry/rust_ci/cargo-test.log');
  const outPath = join(repoRoot, '.kilohare-telemetry/rust_ci/bench-cli.out');
  const issues = [];

  if (!existsSync(logPath)) issues.push('MISSING_CARGO_TEST_LOG');
  if (!existsSync(outPath)) issues.push('MISSING_BENCH_CLI_OUT');
  if (issues.length) {
    return { schemaVersion: 1, workload: 'rust-ci', ok: false, issues, digestSha256: null };
  }

  const logText = readFileSync(logPath, 'utf8');
  const passedTests = [];
  const failedTests = [];
  for (const line of logText.split('\n')) {
    const m = line.match(/^test\s+(\S+)\s+\.\.\.\s+(ok|FAILED|ignored)$/);
    if (!m) continue;
    if (m[2] === 'ok') passedTests.push(m[1]);
    else failedTests.push(`${m[1]}:${m[2]}`);
  }
  passedTests.sort();
  if (passedTests.length < 15) issues.push(`LOW_TEST_COUNT:${passedTests.length}`);
  if (failedTests.length > 0) issues.push(`RUST_TEST_FAILURES:${failedTests.join(',')}`);

  const cliOutput = readFileSync(outPath, 'utf8').trim();
  if (!cliOutput.startsWith('{')) issues.push('INVALID_BENCH_CLI_OUTPUT');

  const payload = {
    passedCount: passedTests.length,
    testsSha256: sha256(canonical(passedTests)),
    cliOutputSha256: sha256(cliOutput),
  };
  const ok = issues.length === 0;
  return {
    schemaVersion: 1,
    workload: 'rust-ci',
    ok,
    passedTests: passedTests.length,
    cliOutputSha256: payload.cliOutputSha256,
    issues,
    digestSha256: ok ? sha256(canonical(payload)) : null,
  };
}

/** Verify containerized Docker integration test assertions and deterministic response digests. */
export function verifyDockerCi(repoRoot) {
  const reportPath = join(repoRoot, '.kilohare-telemetry/docker_ci/integration.json');
  const issues = [];
  if (!existsSync(reportPath)) {
    return {
      schemaVersion: 1,
      workload: 'docker-ci',
      ok: false,
      issues: ['MISSING_INTEGRATION_REPORT'],
      digestSha256: null,
    };
  }
  const report = JSON.parse(readFileSync(reportPath, 'utf8'));
  if (report.ok !== true) issues.push('INTEGRATION_FAILED');
  if (!Array.isArray(report.checks) || report.checks.length < 10) {
    issues.push(`INSUFFICIENT_CHECKS:${report.checks?.length ?? 0}`);
  }
  const normalized = (report.checks ?? []).map((c) => ({
    name: c.name,
    status: c.status,
    bodySha256: c.bodySha256,
  }));
  normalized.sort((a, b) => a.name.localeCompare(b.name));
  const ok = issues.length === 0;
  return {
    schemaVersion: 1,
    workload: 'docker-ci',
    ok,
    checksPassed: normalized.length,
    issues,
    digestSha256: ok ? sha256(canonical(normalized)) : null,
  };
}

function main() {
  const [kind, outPath] = process.argv.slice(2);
  if (!kind || !outPath) {
    throw new Error('Usage: verify-workload.mjs <js-tests|js-build|rust-ci|docker-ci> <output.json>');
  }
  const repoRoot = process.cwd();
  const verifiers = {
    'js-tests': verifyJsTests,
    'js-build': verifyJsBuild,
    'heavy-tests': verifyHeavyTests,
    'rust-ci': verifyRustCi,
    'docker-ci': verifyDockerCi,
  };
  const fn = verifiers[kind];
  if (!fn) throw new Error(`Unknown workload verifier: ${kind}`);
  const result = fn(repoRoot);
  const metadata = {
    caseId: process.env.CASE_ID ?? null,
    provider: process.env.PROVIDER ?? null,
    cacheMode: process.env.CACHE_MODE ?? null,
    profile: process.env.PROFILE ?? null,
    nonce: process.env.NONCE ?? null,
    runId: process.env.GITHUB_RUN_ID_VAL ?? null,
    runAttempt: process.env.GITHUB_RUN_ATTEMPT_VAL ?? null,
    headSha: process.env.GITHUB_SHA_VAL ?? null,
    jobStatus: process.env.JOB_STATUS ?? null,
    cacheHit: process.env.CACHE_HIT ?? null,
  };
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify({ ...result, metadata }, null, 2) + '\n');
  if (!result.ok) process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
