# Calina

Нативная ПК-игра для **Windows** на **Godot 4.3** + веб-превью комнаты.

## Windows (.exe) — основной продукт

Проект: папка `desktop/`

```bash
godot --path desktop
godot --headless --path desktop --export-release "Windows Desktop" desktop/export/windows/Calina.exe
```

Сцена: прямоугольная комната 12×8×3.2 м, 6 потолочных ламп, WASD + мышь.

## Веб-превью

Папка `game/` (Three.js + Vite) — для быстрого просмотра в браузере.

```bash
cd game && npm install && npm run dev
```
