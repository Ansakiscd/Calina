import { countCrossings } from "./crossings";
import type { Graph } from "./types";

const COLORS = {
  grid: "rgba(122, 214, 196, 0.045)",
  cable: "#7ad6c4",
  cableHot: "#ff7a59",
  cableGlow: "rgba(122, 214, 196, 0.18)",
  cableHotGlow: "rgba(255, 122, 89, 0.22)",
  node: "#f4c27a",
  nodeCore: "#fff1d2",
  nodeRing: "rgba(7, 16, 20, 0.55)",
  nodeActive: "#ffe2a8",
  hub: "rgba(47, 191, 163, 0.12)",
};

export type RenderState = {
  graph: Graph;
  dragIndex: number | null;
  pulse: number;
  solved: boolean;
};

export function drawBoard(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: RenderState,
): { crossings: number } {
  ctx.clearRect(0, 0, width, height);
  drawBackdrop(ctx, width, height, state.pulse, state.solved);

  const { count, crossed } = countCrossings(state.graph.nodes, state.graph.edges);

  for (let i = 0; i < state.graph.edges.length; i += 1) {
    const edge = state.graph.edges[i]!;
    const a = state.graph.nodes[edge.a]!;
    const b = state.graph.nodes[edge.b]!;
    const hot = crossed.has(i) && !state.solved;
    drawCable(ctx, a.x, a.y, b.x, b.y, hot, state.pulse);
  }

  for (let i = 0; i < state.graph.nodes.length; i += 1) {
    const node = state.graph.nodes[i]!;
    const active = state.dragIndex === i;
    drawNode(ctx, node.x, node.y, active, state.solved, state.pulse);
  }

  return { crossings: state.solved ? 0 : count };
}

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  pulse: number,
  solved: boolean,
): void {
  const glow = solved ? 0.16 + Math.sin(pulse * 2) * 0.04 : 0.08;
  const grad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.42,
    40,
    width * 0.5,
    height * 0.45,
    Math.max(width, height) * 0.55,
  );
  grad.addColorStop(0, `rgba(47, 191, 163, ${glow})`);
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  const step = 48;
  for (let x = step; x < width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = step; y < height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

function drawCable(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  hot: boolean,
  pulse: number,
): void {
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = hot ? COLORS.cableHotGlow : COLORS.cableGlow;
  ctx.lineWidth = hot ? 10 + Math.sin(pulse * 6) * 1.5 : 8;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.strokeStyle = hot ? COLORS.cableHot : COLORS.cable;
  ctx.lineWidth = hot ? 3.5 : 2.6;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function drawNode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  active: boolean,
  solved: boolean,
  pulse: number,
): void {
  const r = active ? 16 : 13;
  ctx.save();

  ctx.beginPath();
  ctx.fillStyle = COLORS.hub;
  ctx.arc(x, y, r + 10 + (solved ? Math.sin(pulse * 3) * 2 : 0), 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.fillStyle = active || solved ? COLORS.nodeActive : COLORS.node;
  ctx.shadowColor = "rgba(244, 194, 122, 0.45)";
  ctx.shadowBlur = active ? 18 : 10;
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.fillStyle = COLORS.nodeCore;
  ctx.arc(x, y, r * 0.38, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.strokeStyle = COLORS.nodeRing;
  ctx.lineWidth = 2;
  ctx.arc(x, y, r - 1, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

export function hitTestNode(graph: Graph, x: number, y: number, radius = 22): number | null {
  let best: number | null = null;
  let bestDist = radius * radius;
  for (let i = 0; i < graph.nodes.length; i += 1) {
    const n = graph.nodes[i]!;
    const dx = n.x - x;
    const dy = n.y - y;
    const d = dx * dx + dy * dy;
    if (d <= bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return best;
}
