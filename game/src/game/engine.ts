import { countCrossings } from "./crossings";
import { BOARD_SIZE, buildLevelGraph, resetToTangle } from "./graph";
import { LEVELS, loadProgress, markLevelComplete, type Progress } from "./levels";
import { drawBoard, hitTestNode } from "./render";
import type { Graph } from "./types";

export type EngineHooks = {
  onStats: (level: number, crossings: number, levelName: string) => void;
  onWin: (level: number, isLast: boolean) => void;
  onProgress: (progress: Progress) => void;
};

export class UntangleEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private hooks: EngineHooks;
  private levelIndex = 0;
  private graph!: Graph;
  private progress: Progress;
  private dragIndex: number | null = null;
  private dragOffset = { x: 0, y: 0 };
  private solved = false;
  private winEmitted = false;
  private hasMoved = false;
  private pulse = 0;
  private raf = 0;
  private running = false;

  constructor(canvas: HTMLCanvasElement, hooks: EngineHooks) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D недоступен");
    this.canvas = canvas;
    this.ctx = ctx;
    this.hooks = hooks;
    this.progress = loadProgress();
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, this.progress.unlocked - 1));
    this.bindPointer();
    this.loadLevel(this.levelIndex);
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    const tick = (t: number) => {
      this.pulse = t / 1000;
      this.paint();
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  getProgress(): Progress {
    return this.progress;
  }

  getLevelIndex(): number {
    return this.levelIndex;
  }

  loadLevel(index: number): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const def = LEVELS[this.levelIndex]!;
    this.graph = buildLevelGraph(def);
    this.solved = false;
    this.winEmitted = false;
    this.hasMoved = false;
    this.dragIndex = null;
    this.emitStats();
  }

  restart(): void {
    const def = LEVELS[this.levelIndex]!;
    resetToTangle(this.graph, def.seed);
    this.solved = false;
    this.winEmitted = false;
    this.hasMoved = false;
    this.emitStats();
  }

  nextLevel(): void {
    if (this.levelIndex < LEVELS.length - 1) {
      this.loadLevel(this.levelIndex + 1);
    }
  }

  private emitStats(): void {
    const def = LEVELS[this.levelIndex]!;
    const { count } = countCrossings(this.graph.nodes, this.graph.edges);
    this.hooks.onStats(def.id, this.solved ? 0 : count, def.name);
  }

  private paint(): void {
    const { crossings } = drawBoard(this.ctx, BOARD_SIZE.w, BOARD_SIZE.h, {
      graph: this.graph,
      dragIndex: this.dragIndex,
      pulse: this.pulse,
      solved: this.solved,
    });
    this.hooks.onStats(LEVELS[this.levelIndex]!.id, crossings, LEVELS[this.levelIndex]!.name);

    if (
      !this.solved &&
      this.hasMoved &&
      crossings === 0 &&
      this.dragIndex === null
    ) {
      this.solved = true;
      if (!this.winEmitted) {
        this.winEmitted = true;
        const levelId = LEVELS[this.levelIndex]!.id;
        this.progress = markLevelComplete(levelId, this.progress);
        this.hooks.onProgress(this.progress);
        this.hooks.onWin(levelId, this.levelIndex >= LEVELS.length - 1);
      }
    }
  }

  private bindPointer(): void {
    const toLocal = (event: PointerEvent) => {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      return {
        x: (event.clientX - rect.left) * scaleX,
        y: (event.clientY - rect.top) * scaleY,
      };
    };

    this.canvas.addEventListener("pointerdown", (event) => {
      if (this.solved) return;
      const p = toLocal(event);
      const hit = hitTestNode(this.graph, p.x, p.y);
      if (hit === null) return;
      this.dragIndex = hit;
      const node = this.graph.nodes[hit]!;
      this.dragOffset = { x: node.x - p.x, y: node.y - p.y };
      this.canvas.setPointerCapture(event.pointerId);
      this.canvas.classList.add("dragging");
    });

    this.canvas.addEventListener("pointermove", (event) => {
      if (this.dragIndex === null) return;
      const p = toLocal(event);
      const node = this.graph.nodes[this.dragIndex]!;
      node.x = clamp(p.x + this.dragOffset.x, 28, BOARD_SIZE.w - 28);
      node.y = clamp(p.y + this.dragOffset.y, 28, BOARD_SIZE.h - 28);
      this.hasMoved = true;
    });

    const endDrag = (event: PointerEvent) => {
      if (this.dragIndex === null) return;
      this.dragIndex = null;
      this.canvas.classList.remove("dragging");
      try {
        this.canvas.releasePointerCapture(event.pointerId);
      } catch {
        /* already released */
      }
    };

    this.canvas.addEventListener("pointerup", endDrag);
    this.canvas.addEventListener("pointercancel", endDrag);
  }
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}
