import { validateAndSummarize } from '@kilohare-bench/validator';

const SAMPLE = validateAndSummarize({
  schemaVersion: 1,
  provider: 'github-hosted',
  caseId: 'static-render-reference',
  elapsedMs: 32000,
  jobs: [
    { id: 'install', durationMs: 8000, needs: [] },
    { id: 'build', durationMs: 21000, needs: ['install'] },
  ],
});

export default function Page() {
  return (
    <main>
      <h1>Kilohare Multi-Provider Benchmark</h1>
      <p>Reference digest: {SAMPLE.digest}</p>
      <p>Critical path: {SAMPLE.criticalMs} ms</p>
    </main>
  );
}
