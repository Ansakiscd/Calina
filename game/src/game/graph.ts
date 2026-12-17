import { countCrossings, edgesShareVertex, segmentsCross } from "./crossings";
import { createRng, shuffleInPlace } from "./rng";
import type { Edge, Graph, LevelDef, Vec2 } from "./types";

const BOARD = { w: 960, h: 640, pad: 72 };

function circleLayout(count: number, cx: number, cy: number, radius: number): Vec2[] {
  const nodes: Vec2[] = [];
  for (let i = 0; i < count; i += 1) {
    const angle = -Math.PI / 2 + (i / count) * Math.PI * 2;
    nodes.push({
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
    });
  }
  return nodes;
}

function edgeKey(a: number, b: number): string {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

function wouldCross(
  nodes: Vec2[],
  edges: Edge[],
  candidate: Edge,
): boolean {
  const a = nodes[candidate.a]!;
  const b = nodes[candidate.b]!;
  for (const edge of edges) {
    if (edgesShareVertex(edge, candidate)) continue;
    if (segmentsCross(a, b, nodes[edge.a]!, nodes[edge.b]!)) return true;
  }
  return false;
}

/**
 * Build a planar graph: outer cycle + non-crossing chords on a tidy circle,
 * then scramble node positions so the player sees a tangle.
 */
export function buildLevelGraph(level: LevelDef): Graph {
  const rand = createRng(level.seed);
  const cx = BOARD.w / 2;
  const cy = BOARD.h / 2;
  const radius = Math.min(BOARD.w, BOARD.h) / 2 - BOARD.pad;
  const seed = circleLayout(level.nodeCount, cx, cy, radius);

  const edges: Edge[] = [];
  const seen = new Set<string>();

  const addEdge = (a: number, b: number): boolean => {
    if (a === b) return false;
    const key = edgeKey(a, b);
    if (seen.has(key)) return false;
    const candidate = { a, b };
    if (wouldCross(seed, edges, candidate)) return false;
    seen.add(key);
    edges.push(candidate);
    return true;
  };

  for (let i = 0; i < level.nodeCount; i += 1) {
    addEdge(i, (i + 1) % level.nodeCount);
  }

  const candidates: Edge[] = [];
  for (let a = 0; a < level.nodeCount; a += 1) {
    for (let b = a + 2; b < level.nodeCount; b += 1) {
      if (a === 0 && b === level.nodeCount - 1) continue;
      candidates.push({ a, b });
    }
  }
  shuffleInPlace(candidates, rand);

  let added = 0;
  for (const edge of candidates) {
    if (added >= level.extraEdges) break;
    if (addEdge(edge.a, edge.b)) added += 1;
  }

  const nodes = scrambleUntilTangled(seed, edges, level.seed ^ 0x9e3779b9);
  return { nodes, edges, seed };
}

function scrambleUntilTangled(seed: Vec2[], edges: Edge[], scrambleSeed: number): Vec2[] {
  let attemptSeed = scrambleSeed;
  for (let attempt = 0; attempt < 24; attempt += 1) {
    const nodes = scramblePositions(seed, attemptSeed + attempt * 97);
    if (countCrossings(nodes, edges).count > 0) return nodes;
  }
  // Fallback: reverse angular order — guarantees crossings for cycles n>=4.
  return scramblePositions(seed, scrambleSeed ^ 0xdeadbeef).map((n, i, arr) => {
    const mirror = arr[arr.length - 1 - i]!;
    return i < arr.length / 2 ? { ...mirror } : n;
  });
}

function scramblePositions(seed: Vec2[], scrambleSeed: number): Vec2[] {
  const rand = createRng(scrambleSeed);
  const count = seed.length;
  const cx = BOARD.w / 2;
  const cy = BOARD.h / 2;
  const radius = Math.min(BOARD.w, BOARD.h) / 2 - BOARD.pad * 0.85;

  // Place on a circle with jitter so early levels still look tangled.
  const order = Array.from({ length: count }, (_, i) => i);
  shuffleInPlace(order, rand);

  const nodes: Vec2[] = Array.from({ length: count }, () => ({ x: 0, y: 0 }));
  for (let i = 0; i < count; i += 1) {
    const angle = (order[i]! / count) * Math.PI * 2 + rand() * 0.35;
    const r = radius * (0.72 + rand() * 0.28);
    nodes[i] = {
      x: clamp(cx + Math.cos(angle) * r, BOARD.pad, BOARD.w - BOARD.pad),
      y: clamp(cy + Math.sin(angle) * r, BOARD.pad, BOARD.h - BOARD.pad),
    };
  }
  return nodes;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function resetToTangle(graph: Graph, levelSeed: number): void {
  const tangled = scrambleUntilTangled(graph.seed, graph.edges, levelSeed ^ 0x9e3779b9);
  for (let i = 0; i < graph.nodes.length; i += 1) {
    graph.nodes[i] = { ...tangled[i]! };
  }
}

export const BOARD_SIZE = BOARD;
