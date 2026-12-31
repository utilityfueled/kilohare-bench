#!/usr/bin/env node
// Standalone, zero-dependency Linux runner telemetry & phase-timing probe for GitHub Actions.
// Safe to copy verbatim into a public benchmark repository. Never reads secrets or network.
// Usage:
//   node probe.mjs snapshot <output.json>
//   node probe.mjs delta <before.json> <after.json> <output.json>
//   node probe.mjs mark <timings.jsonl> <phase> <start|end> [meta-json]

import {
  appendFileSync,
  mkdirSync,
  opendirSync,
  readFileSync,
  statSync,
  statfsSync,
  writeFileSync,
} from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';

const MAX_COUNTER = 10n ** 30n;

/** Parse a nonnegative decimal integer counter strictly. */
export function parseCounter(raw) {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!/^\d{1,30}$/.test(trimmed)) return undefined;
  const value = BigInt(trimmed);
  return value < MAX_COUNTER ? value : undefined;
}

/** Expand a Linux CPU list like "0-3,8,10-11" into a Set of CPU indices. */
export function parseCpuList(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return undefined;
  const cpus = new Set();
  for (const part of raw.trim().split(',')) {
    const token = part.trim();
    if (!token) return undefined;
    if (/^\d+$/.test(token)) {
      cpus.add(Number(token));
    } else if (/^\d+-\d+$/.test(token)) {
      const [start, end] = token.split('-').map(Number);
      if (start > end || end - start > 4096) return undefined;
      for (let i = start; i <= end; i += 1) cpus.add(i);
    } else {
      return undefined;
    }
  }
  return cpus.size ? cpus : undefined;
}

/** Intersect two Sets without relying on newer runtime helpers. */
function intersect(a, b) {
  const out = new Set();
  for (const item of a) {
    if (b.has(item)) out.add(item);
  }
  return out;
}

/** Parse cgroup v2 "quota period" or v1 quota/period into fractional CPU count. */
export function parseQuota(raw, v2) {
  if (typeof raw !== 'string') return undefined;
  const parts = raw.trim().split(/\s+/);
  if (parts.length !== 2) return undefined;
  const [quotaRaw, periodRaw] = parts;
  if ((v2 && quotaRaw === 'max') || (!v2 && quotaRaw === '-1')) return null;
  const q = parseCounter(quotaRaw);
  const p = parseCounter(periodRaw);
  if (!q || !p || q === 0n || p === 0n) return undefined;
  return Number(q) / Number(p);
}

/** Parse cgroup memory.max / memory.limit_in_bytes. */
export function parseMemoryLimit(raw, v2) {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (v2 && trimmed === 'max') return null;
  const bytes = parseCounter(trimmed);
  if (bytes === undefined) return undefined;
  // cgroup v1 uses huge sentinel values near 2^63 to denote unlimited.
  if (!v2 && bytes >= 1n << 60n) return null;
  return bytes;
}

/** Parse /proc/self/cgroup and /proc/self/mountinfo to resolve visible cgroup ancestor directories. */
export function resolveHierarchies(cgroupText, mountInfoText) {
  const mounts = [];
  for (const line of mountInfoText.split('\n')) {
    if (!line.trim()) continue;
    const sep = line.indexOf(' - ');
    if (sep === -1) continue;
    const left = line.slice(0, sep).split(' ');
    const right = line.slice(sep + 3).split(' ');
    const mountRoot = left[3];
    const mountPoint = left[4];
    const fsType = right[0];
    const superOpts = (right[2] ?? '').split(',');
    if (fsType === 'cgroup2' || fsType === 'cgroup') {
      mounts.push({
        kind: fsType === 'cgroup2' ? 'v2' : 'v1',
        mountRoot,
        mountPoint,
        controllers: fsType === 'cgroup2' ? ['cpu', 'memory', 'cpuset', 'io'] : superOpts,
      });
    }
  }
  const groups = [];
  for (const line of cgroupText.split('\n')) {
    if (!line.trim()) continue;
    const first = line.indexOf(':');
    const second = line.indexOf(':', first + 1);
    if (first === -1 || second === -1) continue;
    const hierarchyId = line.slice(0, first);
    const ctrlsRaw = line.slice(first + 1, second);
    const relPath = line.slice(second + 1).trim();
    const isV2 = hierarchyId === '0' && ctrlsRaw === '';
    const ctrls = isV2 ? ['cpu', 'memory', 'cpuset', 'io'] : ctrlsRaw.split(',').filter(Boolean);
    const matchingMount = mounts.find((m) =>
      isV2 ? m.kind === 'v2' : m.kind === 'v1' && ctrls.every((c) => m.controllers.includes(c)),
    );
    if (!matchingMount) continue;
    const normalizedRel = posix.normalize('/' + relPath);
    const normalizedRoot = posix.normalize('/' + matchingMount.mountRoot);
    let inside = normalizedRel;
    if (normalizedRoot !== '/' && inside.startsWith(normalizedRoot)) {
      inside = inside.slice(normalizedRoot.length) || '/';
    }
    const parts = inside.split('/').filter(Boolean);
    const dirs = [];
    for (let i = parts.length; i >= 0; i -= 1) {
      const sub = parts.slice(0, i).join('/');
      dirs.push(sub ? posix.join(matchingMount.mountPoint, sub) : matchingMount.mountPoint);
    }
    groups.push({
      kind: isV2 ? 'v2' : 'v1',
      mountRoot: normalizedRoot,
      controllers: ctrls,
      dirs,
    });
  }
  return groups;
}

/** Extract a single numeric field from cpu.stat, memory.events, or PSI files. */
function parseStatField(text, key, psi = false) {
  if (!text) return null;
  const rows = text
    .split('\n')
    .filter((line) => line.startsWith(key + ' ') || line.startsWith(key + '\t'));
  if (rows.length !== 1) return null;
  const tokens = rows[0].trim().split(/\s+/).slice(1);
  const candidates = psi
    ? tokens.filter((t) => t.startsWith('total=')).map((t) => t.slice(6))
    : tokens;
  return candidates.length === 1 ? (parseCounter(candidates[0])?.toString() ?? null) : null;
}

/** Parse /proc/cpuinfo for CPU model, logical processor count, and virtualization/flag hints. */
function parseCpuInfo(info) {
  if (!info) return { cpuModel: null, logicalProcessors: null, cpuMhzMedian: null, hypervisorFlag: null };
  const models = new Set();
  const mhzValues = [];
  let processors = 0;
  let hypervisor = false;
  for (const line of info.split('\n')) {
    if (/^processor\s*:/.test(line)) processors += 1;
    const modelMatch = line.match(/^(?:model name|Hardware)\s*:\s*(.+)$/);
    if (modelMatch) models.add(modelMatch[1].trim());
    const mhzMatch = line.match(/^cpu MHz\s*:\s*([0-9.]+)$/);
    if (mhzMatch) mhzValues.push(Number(mhzMatch[1]));
    if (/^flags\s*:.*\bhypervisor\b/.test(line)) hypervisor = true;
  }
  mhzValues.sort((a, b) => a - b);
  const cpuMhzMedian = mhzValues.length
    ? Math.round(mhzValues[Math.floor(mhzValues.length / 2)])
    : null;
  return {
    cpuModel: models.size === 1 ? [...models][0].slice(0, 160) : null,
    logicalProcessors: processors || null,
    cpuMhzMedian,
    hypervisorFlag: processors ? hypervisor : null,
  };
}

/** Parse /proc/self/mountinfo to identify filesystem type & mount source of workspace and /tmp. */
function parseMountForPath(mountInfoText, targetPath) {
  if (!mountInfoText || !targetPath) return null;
  let best = null;
  for (const line of mountInfoText.split('\n')) {
    if (!line.trim()) continue;
    const sep = line.indexOf(' - ');
    if (sep === -1) continue;
    const left = line.slice(0, sep).split(' ');
    const right = line.slice(sep + 3).split(' ');
    const mountPoint = left[4];
    const fsType = right[0];
    const source = right[1] ?? null;
    if (targetPath === mountPoint || targetPath.startsWith(mountPoint === '/' ? '/' : mountPoint + '/')) {
      if (!best || mountPoint.length > best.mountPoint.length) {
        best = { mountPoint, fsType, source };
      }
    }
  }
  return best;
}

function readKernelDefault(path) {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return undefined;
  }
}

function listKernelDefault(path) {
  try {
    const dir = opendirSync(path);
    try {
      const names = [];
      for (let entry = dir.readSync(); entry; entry = dir.readSync()) {
        if (names.length >= 4096) return undefined;
        names.push(entry.name);
      }
      return names;
    } finally {
      dir.closeSync();
    }
  } catch {
    return undefined;
  }
}

function identifyKernelDefault(path) {
  const boot = readKernelDefault('/proc/sys/kernel/random/boot_id')?.trim();
  if (!boot) return undefined;
  try {
    const st = statSync(path, { bigint: true });
    return st.isDirectory() ? `${boot}:${st.dev}:${st.ino}` : undefined;
  } catch {
    return undefined;
  }
}

function diskStatsDefault(targetPath) {
  try {
    const s = statfsSync(targetPath);
    return {
      totalBytes: Number(s.blocks) * Number(s.bsize),
      freeBytes: Number(s.bfree) * Number(s.bsize),
      availableBytes: Number(s.bavail) * Number(s.bsize),
    };
  } catch {
    return null;
  }
}

/** Collect a complete Linux kernel & host telemetry snapshot using injectable readers. */
export function collectSnapshot(input = {}) {
  const platform = input.platform ?? process.platform;
  const arch = input.arch ?? process.arch;
  const read = input.read ?? readKernelDefault;
  const list = input.list ?? listKernelDefault;
  const identify = input.identify ?? identifyKernelDefault;
  const workspaceDir = input.workspaceDir ?? process.env.GITHUB_WORKSPACE ?? process.cwd();
  const env = input.env ?? process.env;
  const diskStats = input.diskStats ?? diskStatsDefault;
  const linux = platform === 'linux';
  const readLinux = (p) => (linux ? read(p) : undefined);
  const unknowns = [];
  if (!linux) unknowns.push('platform');

  const cgroupText = readLinux('/proc/self/cgroup') ?? '';
  const mountInfoText = readLinux('/proc/self/mountinfo') ?? '';
  const groups = linux ? resolveHierarchies(cgroupText, mountInfoText) : [];
  const kinds = new Set(groups.map((g) => g.kind));
  const cgroup = kinds.size > 1 ? 'hybrid' : (groups[0]?.kind ?? 'unknown');
  if (!groups.length) unknowns.push('hierarchy');

  const pickController = (name) => {
    const visible = groups.filter((g) => g.controllers.includes(name));
    const v2 = visible.filter((g) => g.kind === 'v2');
    return (v2.length ? v2 : visible).sort((a, b) => b.dirs.length - a.dirs.length)[0];
  };

  const cpu = pickController('cpu');
  const memory = pickController('memory');
  const sets = pickController('cpuset');

  const statusText = readLinux('/proc/self/status') ?? '';
  const affinityLine = statusText.match(/^Cpus_allowed_list:\s*(.+)$/m)?.[1]?.trim() ?? null;
  const affinity = parseCpuList(affinityLine ?? '');
  if (!affinity) unknowns.push('affinity');

  let cpuset;
  const cpusets = [];
  for (const dir of sets?.dirs ?? []) {
    const raw =
      sets.kind === 'v2'
        ? readLinux(posix.join(dir, 'cpuset.cpus.effective'))
        : readLinux(posix.join(dir, 'cpuset.effective_cpus')) ??
          readLinux(posix.join(dir, 'cpuset.cpus'));
    if (raw === undefined) continue;
    cpusets.push(raw.trim());
    const parsed = parseCpuList(raw);
    if (!parsed) {
      cpuset = undefined;
      break;
    }
    cpuset = cpuset ? intersect(cpuset, parsed) : parsed;
  }
  const allowed = affinity && cpuset ? intersect(affinity, cpuset) : affinity;
  if (!allowed?.size) unknowns.push('cpuset');

  const rootMount = cpu?.kind === 'v2' && cpu.mountRoot === '/' ? cpu.dirs.at(-1) : undefined;
  const rootFiles = rootMount ? new Set(list(rootMount) ?? []) : new Set();
  const rootUnbounded =
    rootFiles.has('cgroup.controllers') &&
    rootFiles.has('cpu.stat') &&
    !rootFiles.has('cpu.max') &&
    !rootFiles.has('memory.max');

  const cpuDirs = rootUnbounded ? cpu.dirs.slice(0, -1) : (cpu?.dirs ?? []);
  const rawQuotas = cpuDirs.map((dir) => {
    if (cpu.kind === 'v2') return readLinux(posix.join(dir, 'cpu.max'))?.trim() ?? null;
    const q = readLinux(posix.join(dir, 'cpu.cfs_quota_us'))?.trim();
    const p = readLinux(posix.join(dir, 'cpu.cfs_period_us'))?.trim();
    return q && p ? `${q} ${p}` : null;
  });
  const quotas = rawQuotas.map((r) => parseQuota(r ?? undefined, cpu?.kind === 'v2'));
  if ((!quotas.length && !rootUnbounded) || quotas.includes(undefined)) unknowns.push('cpu');
  const finiteQuotas = quotas.filter((q) => typeof q === 'number');
  const quotaCpus = finiteQuotas.length ? Math.min(...finiteQuotas) : null;
  const effectiveCpus =
    allowed?.size && !unknowns.includes('cpu')
      ? Math.min(allowed.size, quotaCpus ?? Infinity)
      : null;

  const memInfoText = readLinux('/proc/meminfo') ?? '';
  const totalKb = parseCounter(memInfoText.match(/^MemTotal:\s+(\d+)\s+kB$/m)?.[1]);
  const memDirs = rootUnbounded ? (memory?.dirs.slice(0, -1) ?? []) : (memory?.dirs ?? []);
  const rawMemory = memDirs.map((dir) =>
    readLinux(posix.join(dir, memory.kind === 'v2' ? 'memory.max' : 'memory.limit_in_bytes'))?.trim() ?? null,
  );
  const memLimits = rawMemory.map((r) => parseMemoryLimit(r ?? undefined, memory?.kind === 'v2'));
  let memoryBytes = totalKb ? totalKb * 1024n : null;
  for (const lim of memLimits) {
    if (typeof lim === 'bigint' && (memoryBytes === null || lim < memoryBytes)) {
      memoryBytes = lim;
    }
  }
  if ((!memLimits.length && !rootUnbounded) || memLimits.includes(undefined) || !memoryBytes) {
    unknowns.push('memory');
  }

  const cpuDir = cpu?.dirs[0];
  const memDir = memory?.dirs[0];
  const stats = cpuDir ? readLinux(posix.join(cpuDir, 'cpu.stat')) : undefined;
  const peak = memDir
    ? parseCounter(
        readLinux(
          posix.join(memDir, memory.kind === 'v2' ? 'memory.peak' : 'memory.max_usage_in_bytes'),
        ),
      )
    : undefined;
  const throttledPeriods = parseStatField(stats, 'nr_throttled');
  const throttledNs = cpu?.kind === 'v1' ? parseStatField(stats, 'throttled_time') : null;
  const throttledUs =
    parseStatField(stats, 'throttled_usec') ??
    (throttledNs !== null ? String(BigInt(throttledNs) / 1000n) : null);

  const readPsi = (name) => {
    const cgPsi = cpuDir && cgroup === 'v2' ? readLinux(posix.join(cpuDir, `${name}.pressure`)) : undefined;
    const hostPsi = readLinux(`/proc/pressure/${name}`);
    const text = cgPsi ?? hostPsi;
    return {
      source: cgPsi ? 'cgroup' : hostPsi ? 'host' : 'unavailable',
      someUs: parseStatField(text, 'some', true),
      fullUs: parseStatField(text, 'full', true),
    };
  };

  const memEvents = memDir && cgroup === 'v2' ? readLinux(posix.join(memDir, 'memory.events')) : undefined;
  const cpuInfo = parseCpuInfo(readLinux('/proc/cpuinfo'));
  const scopeId = cpuDir && cgroup === 'v2' ? identify(cpuDir) : undefined;
  const cgroupScopeSha256 = scopeId
    ? createHash('sha256').update(JSON.stringify([scopeId, cpuDir, cgroupText])).digest('hex')
    : null;

  const osRelease = readLinux('/etc/os-release') ?? '';
  const prettyOs = osRelease.match(/^PRETTY_NAME="?([^"\n]+)"?$/m)?.[1] ?? null;
  const kernelVersion = readLinux('/proc/version')?.trim().slice(0, 160) ?? (linux ? null : os.release());

  const imageOs = env.ImageOS ?? null;
  const imageVersion = env.ImageVersion ?? null;
  const runnerImage = imageOs && imageVersion ? `${imageOs}-${imageVersion}` : null;

  return {
    schemaVersion: 1,
    probeVersion: '2.0.0-baseline',
    capturedAt: new Date().toISOString(),
    monotonicMs: Number(process.hrtime.bigint() / 1_000_000n),
    platform: linux ? 'linux' : platform,
    arch,
    cgroup,
    cgroupScopeSha256,
    runnerImage,
    prettyOs,
    kernelVersion,
    cpuModel: cpuInfo.cpuModel,
    logicalProcessors: cpuInfo.logicalProcessors,
    cpuMhzMedian: cpuInfo.cpuMhzMedian,
    hypervisorFlag: cpuInfo.hypervisorFlag,
    affinityCpus: affinity?.size ?? null,
    cpusetCpus: cpuset?.size ?? null,
    quotaCpus,
    effectiveCpus,
    memoryBytes: memoryBytes ? memoryBytes.toString() : null,
    peakBytes: peak !== undefined ? peak.toString() : null,
    throttledUs,
    throttledPeriods,
    cpuUsageUs: parseStatField(stats, 'usage_usec'),
    cpuUserUs: parseStatField(stats, 'user_usec'),
    cpuSystemUs: parseStatField(stats, 'system_usec'),
    cpuPeriods: parseStatField(stats, 'nr_periods'),
    pressure: {
      cpu: readPsi('cpu'),
      memory: readPsi('memory'),
      io: readPsi('io'),
    },
    memoryEvents: {
      high: parseStatField(memEvents, 'high'),
      max: parseStatField(memEvents, 'max'),
      oom: parseStatField(memEvents, 'oom'),
      oomKill: parseStatField(memEvents, 'oom_kill'),
    },
    storage: {
      workspaceMount: linux ? parseMountForPath(mountInfoText, workspaceDir) : null,
      tmpMount: linux ? parseMountForPath(mountInfoText, '/tmp') : null,
      workspaceDisk: diskStats(workspaceDir),
    },
    raw: {
      affinity: affinityLine,
      cpusets,
      quotas: rawQuotas,
      memory: rawMemory,
      ramKb: totalKb?.toString() ?? null,
    },
    unknowns,
  };
}

/** Compute exact monotonic counter deltas between before and after snapshots in the same cgroup scope. */
export function computeDelta(before, after) {
  const sameScope =
    before.platform === 'linux' &&
    after.platform === 'linux' &&
    before.cgroup === 'v2' &&
    after.cgroup === 'v2' &&
    before.cgroupScopeSha256 !== null &&
    before.cgroupScopeSha256 === after.cgroupScopeSha256;

  const sub = (a, b, requireSameScope = true) => {
    if (requireSameScope && !sameScope) return null;
    const x = parseCounter(a ?? undefined);
    const y = parseCounter(b ?? undefined);
    if (x === undefined || y === undefined || y < x) return null;
    return (y - x).toString();
  };

  const psiDelta = (key) => {
    const bp = before.pressure?.[key];
    const ap = after.pressure?.[key];
    if (!bp || !ap || bp.source !== ap.source || bp.source === 'unavailable') {
      return { source: 'unavailable', someUs: null, fullUs: null };
    }
    const requireCgroup = bp.source === 'cgroup';
    return {
      source: bp.source,
      someUs: sub(bp.someUs, ap.someUs, requireCgroup),
      fullUs: sub(bp.fullUs, ap.fullUs, requireCgroup),
    };
  };

  const wallMs =
    typeof before.monotonicMs === 'number' &&
    typeof after.monotonicMs === 'number' &&
    after.monotonicMs >= before.monotonicMs
      ? after.monotonicMs - before.monotonicMs
      : null;

  return {
    schemaVersion: 1,
    sameCgroupScope: sameScope,
    wallMs,
    effectiveCpusChanged: before.effectiveCpus !== after.effectiveCpus,
    memoryBytesChanged: before.memoryBytes !== after.memoryBytes,
    cpuUsageUs: sub(before.cpuUsageUs, after.cpuUsageUs),
    cpuUserUs: sub(before.cpuUserUs, after.cpuUserUs),
    cpuSystemUs: sub(before.cpuSystemUs, after.cpuSystemUs),
    cpuPeriods: sub(before.cpuPeriods, after.cpuPeriods),
    throttledUs: sub(before.throttledUs, after.throttledUs),
    throttledPeriods: sub(before.throttledPeriods, after.throttledPeriods),
    peakBytes: after.peakBytes ?? null,
    pressure: {
      cpu: psiDelta('cpu'),
      memory: psiDelta('memory'),
      io: psiDelta('io'),
    },
    memoryEvents: {
      high: sub(before.memoryEvents?.high, after.memoryEvents?.high),
      max: sub(before.memoryEvents?.max, after.memoryEvents?.max),
      oom: sub(before.memoryEvents?.oom, after.memoryEvents?.oom),
      oomKill: sub(before.memoryEvents?.oomKill, after.memoryEvents?.oomKill),
    },
  };
}

/** CLI entry point for workflow step instrumentation. */
function main() {
  const [command, ...args] = process.argv.slice(2);
  if (command === 'snapshot') {
    const outPath = args[0];
    if (!outPath) throw new Error('Usage: probe.mjs snapshot <output.json>');
    const snap = collectSnapshot();
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, JSON.stringify(snap, null, 2) + '\n');
    return;
  }
  if (command === 'delta') {
    const [beforePath, afterPath, outPath] = args;
    if (!beforePath || !afterPath || !outPath) {
      throw new Error('Usage: probe.mjs delta <before.json> <after.json> <output.json>');
    }
    const before = JSON.parse(readFileSync(beforePath, 'utf8'));
    const after = JSON.parse(readFileSync(afterPath, 'utf8'));
    const delta = computeDelta(before, after);
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, JSON.stringify(delta, null, 2) + '\n');
    return;
  }
  if (command === 'mark') {
    const [logPath, phase, boundary, metaRaw] = args;
    if (!logPath || !phase || !['start', 'end'].includes(boundary)) {
      throw new Error('Usage: probe.mjs mark <timings.jsonl> <phase> <start|end> [meta-json]');
    }
    mkdirSync(dirname(logPath), { recursive: true });
    const record = {
      phase,
      boundary,
      utc: new Date().toISOString(),
      monotonicMs: Number(process.hrtime.bigint() / 1_000_000n),
      ...(metaRaw ? { meta: JSON.parse(metaRaw) } : {}),
    };
    appendFileSync(logPath, JSON.stringify(record) + '\n');
    return;
  }
  throw new Error('Unknown command. Expected snapshot, delta, or mark.');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
