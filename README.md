# Inkstorm Engine

Inkstorm is a Three.js renderer for brushstroke reveals and comic-painted motion. It combines supplied artwork with procedural paint marks, ink contours, posterized shading, halftone and paper grain.

The repository also includes a visual showcase homepage. The banner is presented as the full-width hero visual, all four illustrations are displayed in the artwork gallery, and both MP4 demos are embedded in the motion section.

## View the showcase

Open `index.html` in a browser, or serve the repository root locally:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`. The page loads the media directly from `assets/artwork/` and `assets/videos/`.

To publish it with GitHub Pages, open **Settings → Pages** and select **GitHub Actions** as the build and deployment source. The workflow in `.github/workflows/pages.yml` deploys the showcase whenever the homepage, styles, script or showcase media changes on `main`.

## Features

- Brushstroke, dry-brush, wash, hatch, fill, splatter and image layers.
- Progressive stroke and image reveals with deterministic scene seeds.
- Comic-style post-processing with colour grouping, ink contours, halftone, grain and subtle frame boil.
- JSON scene files, a browser preview, and CLI rendering to PNG or MP4.
- Scene validation and automated rendering checks.
- Dedicated responsive showcase for the artwork and video demos.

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

The image-reveal example uses the Rainy Noir artwork at `assets/artwork/rainy-noir-under-amber-streetlight.webp`.

```bash
node scripts/render.mjs examples/image-reveal.json --still 4 -o out/image-reveal.png
node scripts/render.mjs examples/image-reveal.json -o out/image-reveal.mp4
```

## Use in Antigravity

- Open this repository as your workspace.
- In another workspace, copy `.agents/skills/inkstorm-render` into `~/.gemini/config/skills/`.

Then ask: `Use inkstorm-render to create a 5-second brush title video.`

## Showcase media

The five illustrations and two supplied video demos are already stored in `assets/artwork/` and `assets/videos/`. The root showcase page uses those files directly; keep their filenames and folder paths unchanged. See [the media usage terms](assets/MEDIA-LICENSE.md).

## License

The Inkstorm Engine software is licensed under the [MIT License](LICENSE), permitting commercial use, modification and redistribution subject to its notice and disclaimer requirements.

The showcase artwork and video assets are excluded from the MIT grant. See [assets/MEDIA-LICENSE.md](assets/MEDIA-LICENSE.md) for their separate usage terms.

## Project layout

```text
index.html                 # visual showcase homepage
styles.css                 # responsive gallery and motion showcase styles
showcase.js                # navigation and video behaviour
.agents/skills/inkstorm-render/
  SKILL.md
  references/
  src/
  scripts/
  examples/
  resources/
  test/
assets/
  artwork/                 # five supplied illustrations, including the hero banner
  videos/                  # two supplied demo films
```

## Scope and limitations

The renderer does not generate detailed characters or scenes from scratch. Supply an illustration or photograph through an `image` layer; the brush reveal and comic treatment are applied to that source. There is no visual editor or audio pipeline.
