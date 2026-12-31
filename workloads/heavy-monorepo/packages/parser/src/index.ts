export interface AstNode {
  readonly kind: string;
  readonly id: number;
  readonly label: string;
  readonly children: readonly AstNode[];
}

export function buildTree(depth: number, breadth: number, seed: number): AstNode {
  let counter = seed;
  function mk(d: number): AstNode {
    const id = ++counter;
    const children: AstNode[] = [];
    if (d > 0) {
      for (let i = 0; i < breadth; i += 1) children.push(mk(d - 1));
    }
    return { kind: d === 0 ? 'leaf' : 'branch', id, label: `n_${id}_${d}`, children };
  }
  return mk(depth);
}

export function canonicalFold(node: AstNode): { count: number; checksum: number } {
  let count = 1;
  let checksum = (node.id * 31 + node.label.length) >>> 0;
  for (const child of node.children) {
    const sub = canonicalFold(child);
    count += sub.count;
    checksum = (Math.imul(checksum, 16777619) ^ sub.checksum) >>> 0;
  }
  return { count, checksum };
}

export function roundtripTree(depth: number, breadth: number, seed: number): number {
  const raw = JSON.stringify(buildTree(depth, breadth, seed));
  const parsed = JSON.parse(raw) as AstNode;
  return canonicalFold(parsed).checksum;
}
