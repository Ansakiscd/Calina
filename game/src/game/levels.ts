import type { LevelDef } from "./types";

/**
 * Hand-tuned difficulty curve: outer cycle + increasing chords.
 * Graphs are generated as planar embeddings, then scrambled — always solvable.
 */
export const LEVELS: LevelDef[] = [
  { id: 1, name: "Искра", nodeCount: 4, extraEdges: 0, seed: 101 },
  { id: 2, name: "Петля", nodeCount: 5, extraEdges: 1, seed: 202 },
  { id: 3, name: "Мост", nodeCount: 6, extraEdges: 2, seed: 303 },
  { id: 4, name: "Узел", nodeCount: 6, extraEdges: 3, seed: 404 },
  { id: 5, name: "Кольцо", nodeCount: 7, extraEdges: 3, seed: 505 },
  { id: 6, name: "Сетка", nodeCount: 7, extraEdges: 4, seed: 606 },
  { id: 7, name: "Маршрут", nodeCount: 8, extraEdges: 4, seed: 707 },
  { id: 8, name: "Кластер", nodeCount: 8, extraEdges: 5, seed: 808 },
  { id: 9, name: "Магистраль", nodeCount: 9, extraEdges: 5, seed: 909 },
  { id: 10, name: "Хаос", nodeCount: 10, extraEdges: 6, seed: 1010 },
  { id: 11, name: "Шторм", nodeCount: 11, extraEdges: 7, seed: 1111 },
  { id: 12, name: "Ядро", nodeCount: 12, extraEdges: 8, seed: 1212 },
];

const STORAGE_KEY = "calina-untangle-progress-v1";

export type Progress = {
  unlocked: number;
  completed: number[];
};

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { unlocked: 1, completed: [] };
    const parsed = JSON.parse(raw) as Progress;
    return {
      unlocked: Math.max(1, Math.min(LEVELS.length, parsed.unlocked || 1)),
      completed: Array.isArray(parsed.completed) ? parsed.completed : [],
    };
  } catch {
    return { unlocked: 1, completed: [] };
  }
}

export function saveProgress(progress: Progress): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function markLevelComplete(levelId: number, progress: Progress): Progress {
  const completed = progress.completed.includes(levelId)
    ? progress.completed
    : [...progress.completed, levelId];
  const unlocked = Math.max(progress.unlocked, Math.min(LEVELS.length, levelId + 1));
  const next = { unlocked, completed };
  saveProgress(next);
  return next;
}
