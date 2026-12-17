# Calina

Casual network-untangle puzzle. Drag routers until no cables cross.

## Play (web prototype)

Development happens in `game/` so you can iterate in the browser without downloading builds. The shipping target is a native Windows `.exe` via Godot in `desktop/` (not required for this prototype).

```bash
cd game
npm install
npm run dev
```

Open the URL Vite prints (default `http://127.0.0.1:5173`).

### Controls

- Drag amber nodes to move them
- Teal cables are clear; coral cables still cross
- Clear all crossings to finish the level
- **Сначала** — reshuffle the current tangle
- **Уровни** — pick an unlocked level (12 total)

Progress is stored in the browser (`localStorage`).

## Project layout

| Path | Role |
|------|------|
| `game/` | Playable web prototype (Vite + TypeScript + canvas) |
| `desktop/` | Godot Windows build target (future) |
