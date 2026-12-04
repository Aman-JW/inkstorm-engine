# Inkstorm Engine

Inkstorm is a Three.js renderer for brushstroke reveals and comic-painted motion. It combines supplied artwork with procedural paint marks, ink contours, posterized shading, halftone and paper grain.

## Features

- Brushstroke, dry-brush, wash, hatch, fill, splatter and image layers.
- Progressive stroke and image reveals with deterministic scene seeds.
- Comic-style post-processing with colour grouping, ink contours, halftone, grain and subtle frame boil.
- JSON scene files, a browser preview, and CLI rendering to PNG or MP4.
- Built-in validation and a small sample gallery.

## Requirements

- Node.js 20 or newer.
- ffmpeg on PATH for MP4 rendering.
- Chromium installed through Playwright.

## Quick start

```bash
cd .agents/skills/inkstorm-render
npm ci
npx playwright install chromium
npm test
npm run demo
```

The demo writes `out/demo.mp4`. To render one frame:

```bash
node scripts/render.mjs examples/image-reveal.json --still 4 -o out/image-reveal.png
```

## Use in Antigravity

- Open this repository as your workspace.
- In another workspace, copy `.agents/skills/inkstorm-render` into `~/.gemini/config/skills/`.

Then ask: `Use inkstorm-render to create a 5-second brush title video.`

## Sample gallery

![Rooftop Afterglow](assets/artwork/rooftop-afterglow.svg)

The included SVG is a simple fictional sample used to demonstrate the renderer. The small MP4 in `assets/videos/` is a separate camera-motion study, not an export of the Inkstorm renderer.

- [Sample motion study](assets/videos/reveal-mini.mp4)
- [Gallery metadata](assets/demos/rooftop-afterglow.json)
- [Asset notes](assets/README.md)

## Project layout

```text
.agents/skills/inkstorm-render/
  SKILL.md
  references/
  src/
  scripts/
  examples/
  resources/
  test/
assets/
  artwork/
  demos/
  videos/
```

## Scope and limitations

The renderer does not generate detailed characters or scenes from scratch. Supply an illustration or photograph through an `image` layer; the brush reveal and comic treatment are applied to that source. There is no visual editor or audio pipeline.

## Licence

No licence has been selected. Public visibility alone does not grant reuse rights.
