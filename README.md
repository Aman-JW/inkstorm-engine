# Inkstorm Engine

A Three.js image-compositing and brushstroke renderer with an Antigravity agent skill. It combines supplied artwork with a progressive brush reveal, ink contours, posterized comic shading, halftone, paper grain and procedural paint marks.

## What's included

- Image-driven comic treatment: tonal grouping, Sobel-style ink contours, halftone, warm contrast and paper grain.
- Procedural brush strokes, dry-brush fragments, ink washes, splatter and progressive image reveals.
- JSON scene examples for brush-title and image-reveal compositions.
- A browser player and local render/server scripts.
- A sample gallery under `assets/` with fictional showcase artwork and a short MP4 motion study. These are demonstration assets, not user artwork.

## Quick start

Requirements: Node.js 18+, ffmpeg.

```bash
cd .agents/skills/inkstorm-render
npm install
npx playwright install chromium
npm run demo
```

The demo writes `out/demo.mp4` (ffmpeg required).

To render the image-reveal scene, run:

```bash
node scripts/render.mjs examples/image-reveal.json --still 4 -o out/image-reveal.png
```

## Use in Antigravity

- **This repository:** open the repo as your workspace.
- **Other workspaces:** copy `.agents/skills/inkstorm-render` into `~/.gemini/config/skills/`.

Then ask: `Use inkstorm-render to create a 5-second brush title video.`

## Sample gallery

![Rooftop Afterglow](assets/artwork/rooftop-afterglow.svg)

- [Short reveal motion study](assets/videos/reveal-mini.mp4)
- [Gallery metadata](assets/demos/rooftop-afterglow.json)
- [Asset notes](assets/README.md)

The clip is a lightweight camera-motion example created from the sample still; it is not represented as an export produced by the Inkstorm renderer.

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
  demos/                # gallery metadata
  videos/               # short sample motion study
```

## Scope and limitations

The renderer does not invent detailed characters or scenes from scratch. Supply a source illustration or photograph through the scene `image` layer; the comic treatment and reveal are applied to that source. The project currently has no visual editor or audio pipeline.

## License

No license has been selected yet. Unless a license is added, standard copyright applies; public visibility alone does not grant reuse rights.
