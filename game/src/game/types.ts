export type Vec2 = { x: number; y: number };

export type Edge = { a: number; b: number };

export type Graph = {
  nodes: Vec2[];
  edges: Edge[];
  /** Planar seed positions used when regenerating a tangle. */
  seed: Vec2[];
};

export type LevelDef = {
  id: number;
  name: string;
  nodeCount: number;
  /** Extra chords beyond the outer cycle (0 = cycle only). */
  extraEdges: number;
  seed: number;
};
