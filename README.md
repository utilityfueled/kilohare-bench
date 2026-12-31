# Kilohare Public CI Runner Benchmark Suite

Reproducible, public-safe CI benchmark workloads for measuring end-to-end latency, phase-by-phase bottlenecks, Linux cgroup/PSI telemetry, work equivalence, and cost across CI runner providers (`ubuntu-24.04`, `blacksmith-4vcpu-ubuntu-2404`, and `coreload-fast-2core-4thread-8gb`).

## Workloads

1. `workloads/js-monorepo` — pnpm + Turborepo + 3 direct Vitest suites (with V8 coverage) + Next.js 16 Turbopack static export (parallel `tests` and `build` jobs).
2. `workloads/rust-workspace` — Multi-crate pure-std Rust 1.85 release build + parallel `cargo test` + deterministic binary verification.
3. `workloads/docker-service` — Multi-stage Docker BuildKit image build + containerized Node 24 HTTP integration test suite.
4. `workloads/heavy-monorepo` — Heavy test-bound 6-package TypeScript + pnpm + Turborepo + Vitest monorepo (40 test files, 240 assertions, V8 coverage) supporting `current / A / B / C / D` concurrency profiles.

All workflows are manual `workflow_dispatch` only, enforce `github.ref_protected == true` on the default branch, pin external actions by full commit SHA, and upload zero secrets.
