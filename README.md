# Calina

Нативная ПК-игра для **Windows** на движке **Godot 4.3**.

## Что есть сейчас

- Прямоугольное помещение **12 × 8 × 3.2 м** (пол, стены, потолок, плинтус)
- **6 потолочных панельных ламп** с тёплым светом и тенями
- Управление от первого лица: клик → захват мыши, **WASD**, **Esc**

## Windows (.exe)

Сборка: `game/export/windows/Calina.exe` (после экспорта).

Локально в Godot Editor:

1. Откройте папку `game` в Godot 4.3
2. **Project → Export → Windows Desktop → Export Project**

Из командной строки (нужны export templates 4.3):

```bash
godot --headless --path game --export-release "Windows Desktop" game/export/windows/Calina.exe
```

## Запуск из редактора

```bash
godot --path game
```

Или откройте `game/project.godot` в Godot 4.3 и нажмите Play.

## Структура

```
game/
  project.godot
  scenes/main.tscn
  scripts/room_builder.gd
  scripts/player.gd
  export_presets.cfg
```

Прототип на Three.js (браузер) сохранён в `archive/web-prototype/` — основной путь развития: Godot → Windows `.exe`.
