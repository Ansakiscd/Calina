import "./style.css";
import { UntangleEngine } from "./game/engine";
import { LEVELS, type Progress } from "./game/levels";

function requireEl<T extends Element>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`Не найден элемент: ${selector}`);
  return el;
}

const canvas = requireEl<HTMLCanvasElement>("#board");
const levelLabel = requireEl<HTMLElement>("#level-label");
const crossLabel = requireEl<HTMLElement>("#cross-label");
const hint = requireEl<HTMLElement>("#hint");
const winOverlay = requireEl<HTMLElement>("#win-overlay");
const winTitle = requireEl<HTMLElement>("#win-title");
const winCopy = requireEl<HTMLElement>("#win-copy");
const levelsOverlay = requireEl<HTMLElement>("#levels-overlay");
const levelGrid = requireEl<HTMLElement>("#level-grid");
const restartBtn = requireEl<HTMLButtonElement>("#restart-btn");
const levelsBtn = requireEl<HTMLButtonElement>("#levels-btn");
const nextBtn = requireEl<HTMLButtonElement>("#next-btn");
const replayBtn = requireEl<HTMLButtonElement>("#replay-btn");
const closeLevelsBtn = requireEl<HTMLButtonElement>("#close-levels-btn");

let hintHidden = false;

function hideHintSoon(): void {
  if (hintHidden) return;
  hintHidden = true;
  window.setTimeout(() => hint.classList.add("fade"), 4200);
}

function renderLevelGrid(progress: Progress, currentId: number): void {
  levelGrid.innerHTML = "";
  for (const level of LEVELS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "level-chip";
    btn.textContent = String(level.id);
    btn.title = level.name;
    const unlocked = level.id <= progress.unlocked;
    const done = progress.completed.includes(level.id);
    if (done) btn.classList.add("done");
    if (level.id === currentId) btn.classList.add("current");
    btn.disabled = !unlocked;
    btn.addEventListener("click", () => {
      engine.loadLevel(level.id - 1);
      levelsOverlay.classList.add("hidden");
      winOverlay.classList.add("hidden");
    });
    levelGrid.appendChild(btn);
  }
}

const engine = new UntangleEngine(canvas, {
  onStats: (level, crossings, levelName) => {
    levelLabel.textContent = `${level}`;
    levelLabel.title = levelName;
    crossLabel.textContent = String(crossings);
    crossLabel.classList.toggle("hot", crossings > 0);
    crossLabel.classList.toggle("cool", crossings === 0);
  },
  onWin: (level, isLast) => {
    winTitle.textContent = isLast ? "Сеть полностью восстановлена" : `Уровень ${level} пройден`;
    winCopy.textContent = isLast
      ? "Все 12 узлов Calina снова на связи."
      : `«${LEVELS[level - 1]?.name ?? ""}» — кабели без пересечений.`;
    nextBtn.textContent = isLast ? "К уровням" : "Дальше";
    nextBtn.dataset.mode = isLast ? "levels" : "next";
    winOverlay.classList.remove("hidden");
  },
  onProgress: (progress) => {
    renderLevelGrid(progress, LEVELS[engine.getLevelIndex()]!.id);
  },
});

renderLevelGrid(engine.getProgress(), LEVELS[engine.getLevelIndex()]!.id);
engine.start();
hideHintSoon();

restartBtn.addEventListener("click", () => {
  winOverlay.classList.add("hidden");
  engine.restart();
});

levelsBtn.addEventListener("click", () => {
  renderLevelGrid(engine.getProgress(), LEVELS[engine.getLevelIndex()]!.id);
  levelsOverlay.classList.remove("hidden");
});

closeLevelsBtn.addEventListener("click", () => {
  levelsOverlay.classList.add("hidden");
});

replayBtn.addEventListener("click", () => {
  winOverlay.classList.add("hidden");
  engine.restart();
});

nextBtn.addEventListener("click", () => {
  winOverlay.classList.add("hidden");
  if (nextBtn.dataset.mode === "levels") {
    renderLevelGrid(engine.getProgress(), LEVELS[engine.getLevelIndex()]!.id);
    levelsOverlay.classList.remove("hidden");
    return;
  }
  engine.nextLevel();
});

levelsOverlay.addEventListener("click", (event) => {
  if (event.target === levelsOverlay) levelsOverlay.classList.add("hidden");
});

canvas.addEventListener("pointerdown", () => hideHintSoon(), { once: true });
