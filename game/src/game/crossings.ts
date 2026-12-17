import type { Edge, Vec2 } from "./types";

function orient(a: Vec2, b: Vec2, c: Vec2): number {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

function onSegment(a: Vec2, b: Vec2, c: Vec2): boolean {
  return (
    Math.min(a.x, b.x) <= c.x &&
    c.x <= Math.max(a.x, b.x) &&
    Math.min(a.y, b.y) <= c.y &&
    c.y <= Math.max(a.y, b.y)
  );
}

/** Proper or improper intersection of open segments, excluding shared endpoints. */
export function segmentsCross(p1: Vec2, q1: Vec2, p2: Vec2, q2: Vec2): boolean {
  const o1 = orient(p1, q1, p2);
  const o2 = orient(p1, q1, q2);
  const o3 = orient(p2, q2, p1);
  const o4 = orient(p2, q2, q1);

  const eps = 1e-9;
  const s1 = Math.sign(Math.abs(o1) < eps ? 0 : o1);
  const s2 = Math.sign(Math.abs(o2) < eps ? 0 : o2);
  const s3 = Math.sign(Math.abs(o3) < eps ? 0 : o3);
  const s4 = Math.sign(Math.abs(o4) < eps ? 0 : o4);

  if (s1 !== 0 && s2 !== 0 && s3 !== 0 && s4 !== 0 && s1 !== s2 && s3 !== s4) {
    return true;
  }

  // Collinear overlaps count as crossings (classic Untangle feel).
  if (s1 === 0 && onSegment(p1, q1, p2)) return true;
  if (s2 === 0 && onSegment(p1, q1, q2)) return true;
  if (s3 === 0 && onSegment(p2, q2, p1)) return true;
  if (s4 === 0 && onSegment(p2, q2, q1)) return true;

  return false;
}

export function edgesShareVertex(a: Edge, b: Edge): boolean {
  return a.a === b.a || a.a === b.b || a.b === b.a || a.b === b.b;
}

export function countCrossings(nodes: Vec2[], edges: Edge[]): {
  count: number;
  crossed: Set<number>;
} {
  const crossed = new Set<number>();
  let count = 0;

  for (let i = 0; i < edges.length; i += 1) {
    const e1 = edges[i]!;
    for (let j = i + 1; j < edges.length; j += 1) {
      const e2 = edges[j]!;
      if (edgesShareVertex(e1, e2)) continue;
      const a = nodes[e1.a]!;
      const b = nodes[e1.b]!;
      const c = nodes[e2.a]!;
      const d = nodes[e2.b]!;
      if (segmentsCross(a, b, c, d)) {
        count += 1;
        crossed.add(i);
        crossed.add(j);
      }
    }
  }

  return { count, crossed };
}
