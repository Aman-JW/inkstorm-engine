# Inkstorm Engine

A Three.js brushstroke renderer and Antigravity agent skill for turning JSON scene descriptions into stylized, comic-inspired PNG and MP4 renders.

## What's included

- Procedural brush strokes, ink washes, splatter, halftone, paper grain and shader effects.
- JSON scene examples for brush-title and image-reveal compositions.
- A browser player and local render/server scripts.
- A sample gallery under `assets/` with illustrative artwork and short demo clips. These are fictional showcase assets, not user artwork.

## Quick start

Requirements: Node.js 18+, ffmpeg.

```bash
cd .agents/skills/inkstorm-render
npm install
npx playwright install chromium
npm run demo
```

The demo writes `out/demo.mp4` (ffmpeg required).

## Use in Antigravity

- **This repository:** open the repo as your workspace.
- **Other workspaces:** copy `.agents/skills/inkstorm-render` into `~/.gemini/config/skills/`.

Then ask: `Use inkstorm-render to create a 5-second brush title video.`

## Project layout

```text
.agents/skills/inkstorm-render/
  SKILL.md
  references/scene-format.md
  src/                 # renderer, layers, shaders and strokes
  scripts/             # render and local server entry points
  examples/            # JSON scene files
  resources/            # browser player
assets/
  artwork/              # sample stills
  demos/                # scene files for the gallery
  videos/               # short rendered demo clips
```

## Scope and limitations

The renderer creates procedural marks and compositing effects. Detailed characters or photographic subjects are supplied through the scene `image` layer; the engine does not independently draw detailed characters. The project currently has no visual editor or audio pipeline.

## License

See `LICENSE` for reuse terms.
