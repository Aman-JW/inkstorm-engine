# Inkstorm Engine

Inkstorm is a Three.js renderer for brushstroke reveals and comic-painted motion. It combines supplied artwork with procedural paint marks, ink contours, posterized shading, halftone and paper grain.

## Features

- Brushstroke, dry-brush, wash, hatch, fill, splatter and image layers.
- Progressive stroke and image reveals with deterministic scene seeds.
- Comic-style post-processing with colour grouping, ink contours, halftone, grain and subtle frame boil.
- JSON scene files, a browser preview, and CLI rendering to PNG or MP4.
- Scene validation and automated rendering checks.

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

The procedural brush-title demo writes `out/demo.mp4`.

## Render one of the supplied illustrations

The image-reveal example is configured to use the Rainy Noir artwork in `assets/artwork/`. Add the showcase media to the repository first; see [assets/README.md](assets/README.md).

```bash
node scripts/render.mjs examples/image-reveal.json --still 4 -o out/image-reveal.png
node scripts/render.mjs examples/image-reveal.json -o out/image-reveal.mp4
```

## Use in Antigravity

- Open this repository as your workspace.
- In another workspace, copy `.agents/skills/inkstorm-render` into `~/.gemini/config/skills/`.

Then ask: `Use inkstorm-render to create a 5-second brush title video.`

## Showcase media

The five supplied illustrations and two supplied video demos belong in `assets/artwork/` and `assets/videos/`. They are intentionally kept separate from the renderer source. Follow [the media setup guide](assets/README.md) to add them.

## License

The Inkstorm Engine software is licensed under the [MIT License](LICENSE), permitting commercial use, modification and redistribution subject to its notice and disclaimer requirements.

The showcase artwork and video assets are excluded from the MIT grant. See [assets/MEDIA-LICENSE.md](assets/MEDIA-LICENSE.md) for their separate usage terms.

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
  artwork/              # five supplied showcase images
  videos/               # two supplied demo videos
```

## Scope and limitations

The renderer does not generate detailed characters or scenes from scratch. Supply an illustration or photograph through an `image` layer; the brush reveal and comic treatment are applied to that source. There is no visual editor or audio pipeline.
