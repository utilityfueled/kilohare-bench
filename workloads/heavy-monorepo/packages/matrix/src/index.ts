export function matmulChecksum(n: number, seed: number): number {
  const a = new Float64Array(n * n);
  const b = new Float64Array(n * n);
  let state = seed >>> 0;
  for (let i = 0; i < n * n; i += 1) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    a[i] = (state & 0xff) / 256;
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    b[i] = (state & 0xff) / 256;
  }
  let sum = 0;
  for (let i = 0; i < n; i += 1) {
    const rowOff = i * n;
    for (let k = 0; k < n; k += 1) {
      const aik = a[rowOff + k]!;
      const bOff = k * n;
      for (let j = 0; j < n; j += 1) {
        sum += aik * b[bOff + j]!;
      }
    }
  }
  return Math.round(sum * 1000) / 1000;
}
