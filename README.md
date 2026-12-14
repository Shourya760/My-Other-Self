# My Other Self

A browser-playable 2D cooperative puzzle-platformer where you control two independent characters—a **Human** and their living **Shadow**—who must work together to unlock each chamber's exit.

## Features

- **Two Independent Characters**: Coordinate the Human (physical world) and Shadow (darkness and shadow passages).
- **Cooperative Mechanics**:
  - **Boxes & Physical Plates**: The Human pushes boxes to hold down gold pressure plates or reach higher ledges.
  - **Shadow Gates & Shadow Switches**: Only the Shadow can pass through barred violet Shadow Gates and activate Shadow Switches.
  - **Light & Shadow Bridges**: The Human rotates lamps (`E`) to clear bright light beams that block the Shadow and solidify dark Shadow Bridges.
  - **Memory Fragments**: Optional hidden collectibles across all three chapters that unlock a secret ending when all are found.
- **Zero Dependencies**: Built with plain HTML, CSS, JavaScript (HTML5 Canvas), and procedural Web Audio sound effects—no build step or package installation required.

## Controls

| Key | Action |
| --- | --- |
| `A` / `D` | Move Human left / right |
| `Space` or `W` | Jump with Human |
| `Left` / `Right` Arrow | Move Shadow left / right |
| `Up` Arrow | Jump with Shadow |
| `E` | Rotate nearby lamp (Human only) |
| `Tab` | Switch focus indicator |
| `R` | Restart current chapter |
| `M` | Mute / unmute sound |
| `Esc` | Pause / open menu |
| `Enter` | Start or continue from menus |

## How to Run

### Option 1: Open Directly in a Browser
1. Navigate to the project folder.
2. Double-click `index.html` (or open it from your browser via **File -> Open File...**).

### Option 2: Run with a Local Server (Recommended)
From the project root directory, start Python's built-in HTTP server:

```sh
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

## Project Structure

```text
.
├── index.html        # App shell, HUD, and pause/title/ending overlays
├── styles.css        # Atmospheric styling and layout
├── README.md         # Documentation and run guide
└── src/
    ├── audio.js      # Procedural Web Audio synthesizer
    ├── levels.js     # Data-driven chapter layouts (Chapters 1–3)
    ├── engine.js     # Physics, collisions, switches, light/shadow rules
    ├── renderer.js   # 2D Canvas rendering for characters and world objects
    └── main.js       # Game loop, input handling, and UI state
```
