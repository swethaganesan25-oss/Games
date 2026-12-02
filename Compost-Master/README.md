# Compost Master

**Compost Master** is a 2D nature-themed educational sorting arcade game built with HTML5 Canvas, CSS3, and JavaScript. Help **Eco**, the friendly environmental guardian, sort organic materials into their proper composting stages across two handcrafted levels.

## Features

- **Main Character (Eco):** Expressive 2D guardian with idle breathing, walking, running, pickup, throwing, happy celebration, and sad animations.
- **Layered Forest & Garden Worlds:** Parallax hills, illustrated trees, swaying wildflowers, fluttering butterflies, floating leaves, sunbeams, and glowing forest motes.
- **Three Compost Stations:**
  1. **Green / Fresh Materials:** Vegetable scraps, fruit peels, fresh leaves, grass clippings.
  2. **Brown / Dry Materials:** Dry leaves, twigs, cardboard, sawdust.
  3. **Finished Compost:** Dark rich compost, mature organic matter.
- **Two Playable Levels:**
  - **Level 1 — The Beginner's Garden:** Relaxed pace with helpful category clues; sort **10** materials to unlock Level 2.
  - **Level 2 — The Challenge Forest:** **60-second** timer, shifting compost station positions, speed bonuses, streak multipliers, and **15** randomized materials.
- **Controls:** Mouse drag-and-drop, touch drag-and-drop, and keyboard shortcuts (`1`, `2`, `3` to sort; `P` or `Esc` to pause).
- **Audio:** Custom `.wav` sound effects plus a soothing Web Audio API pentatonic nature loop with a persistent Sound ON/OFF toggle.

## Project Structure

```text
Compost-Master/
├── index.html
├── style.css
├── game.js
├── README.md
└── assets/
    ├── audio/
    ├── backgrounds/
    ├── characters/
    ├── compost-bins/
    ├── effects/
    ├── materials/
    └── ui/
```

## How to Run

Open `Compost-Master/index.html` in any modern web browser, or serve the `Compost-Master/` folder with any static HTTP server.
