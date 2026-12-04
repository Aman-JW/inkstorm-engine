<div align="center">
  <img src="assets/artwork/inkstorm-engine-comic-banner.webp" alt="Inkstorm Engine — comic brushstroke banner" width="100%">

  <h1>INKSTORM ENGINE</h1>
  <p><strong>A Three.js rendering engine for brushstroke reveals and comic-painted motion.</strong></p>
  <p>Turn supplied artwork into expressive, cinematic scenes with painted transitions, ink contours, halftone texture and motion.</p>

  <p>
    <a href="#sample-artwork">Sample artwork</a> ·
    <a href="#motion-studies">Watch the demos</a> ·
    <a href="#quick-start">Quick start</a> ·
    <a href="https://github.com/Aman-JW/inkstorm-engine">Source code</a>
  </p>
</div>

<p align="center">
  <img alt="Three.js" src="https://img.shields.io/badge/Three.js-rendering-black?logo=threedotjs">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white">
  <img alt="Output" src="https://img.shields.io/badge/Export-PNG%20%2F%20MP4-8b5cf6">
  <img alt="Style" src="https://img.shields.io/badge/Style-Brushstroke%20%2B%20Comic-e56a35">
  <img alt="Skill" src="https://img.shields.io/badge/Antigravity-Skill-64748b">
</p>

## The idea

Inkstorm combines supplied illustrations with procedural paint marks, dry-brush strokes, washes, hatching, splatter, ink contours and posterised shading. Scene files define the artwork layers, camera movement and reveal timing. Render the result as a still PNG or an MP4 sequence.

## Sample artwork

A selection of the artwork included with the project. Select an image to open its full-size file.

<table>
  <tr>
    <td width="50%">
      <a href="assets/artwork/rainy-noir-under-amber-streetlight.webp">
        <img src="assets/artwork/rainy-noir-under-amber-streetlight.webp" alt="Rainy noir beneath an amber streetlight" width="100%">
      </a>
      <p align="center"><strong>01 · Rainy Noir</strong><br><sub>Atmosphere / Light</sub></p>
    </td>
    <td width="50%">
      <a href="assets/artwork/rugged-bearded-man-in-dramatic-brushstrokes.webp">
        <img src="assets/artwork/rugged-bearded-man-in-dramatic-brushstrokes.webp" alt="Portrait of a rugged bearded man in dramatic brushstrokes" width="100%">
      </a>
      <p align="center"><strong>02 · The Portrait</strong><br><sub>Character / Ink</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <a href="assets/artwork/neon-rain-shadow-alley.webp">
        <img src="assets/artwork/neon-rain-shadow-alley.webp" alt="Neon-lit alley in the rain" width="100%">
      </a>
      <p align="center"><strong>03 · Neon Shadows</strong><br><sub>Noir / Colour</sub></p>
    </td>
    <td width="50%">
      <a href="assets/artwork/sunset-sentinel-above-the-city.webp">
        <img src="assets/artwork/sunset-sentinel-above-the-city.webp" alt="Sentinel overlooking a city at sunset" width="100%">
      </a>
      <p align="center"><strong>04 · The Sentinel</strong><br><sub>Horizon / Scale</sub></p>
    </td>
  </tr>
</table>

## Motion studies

The video files are included in the repository. Click either visual preview to open the MP4.

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="assets/videos/inkstorm-artwork-reveal.mp4">
        <img src="assets/artwork/rainy-noir-under-amber-streetlight.webp" alt="Open the Inkstorm artwork reveal video" width="100%">
      </a>
      <h3>▶ Artwork Reveal</h3>
      <p>From the first brush mark to the finished frame.</p>
      <p><a href="assets/videos/inkstorm-artwork-reveal.mp4"><strong>▶ Watch artwork reveal (MP4)</strong></a></p>
    </td>
    <td width="50%" valign="top">
      <a href="assets/videos/inkstorm-title-demo.mp4">
        <img src="assets/artwork/rugged-bearded-man-in-dramatic-brushstrokes.webp" alt="Open the Inkstorm title demo video" width="100%">
      </a>
      <h3>▶ Title Sequence</h3>
      <p>Painted typography with a cinematic pulse.</p>
      <p><a href="assets/videos/inkstorm-title-demo.mp4"><strong>▶ Watch title demo (MP4)</strong></a></p>
    </td>
  </tr>
</table>

> GitHub README previews do not behave like a full video player for repository MP4 files. The preview images above are clickable and open the corresponding video file.

## What the engine does

- **Layer-based scenes:** combine image layers, brush marks, washes, hatching and splatter.
- **Progressive reveals:** animate strokes and image layers with deterministic scene seeds.
- **Comic finish:** apply ink contours, colour grouping, halftone, paper grain and subtle frame boil.
- **Camera motion:** create controlled pans, zooms and reveal sequences.
- **Still or motion output:** render scene definitions to PNG or MP4.
- **Antigravity skill:** use the renderer through the included `inkstorm-render` skill.

## Quick start

### Requirements

- Node.js 20 or newer.
- ffmpeg on PATH for MP4 rendering.
- Chromium installed through Playwright.

### Install and run

```bash
git clone https://github.com/Aman-JW/inkstorm-engine.git
cd inkstorm-engine/.agents/skills/inkstorm-render
npm ci
npx playwright install chromium
npm test
npm run demo
```

The procedural brush-title demo writes `out/demo.mp4`.

### Run the visual showcase

From the repository root:

```bash
python -m http.server 8080
```

Open `http://localhost:8080`. The homepage loads the banner, gallery artwork and video files from the `assets/` directory.

### Render a supplied illustration

From the repository root:

```bash
node .agents/skills/inkstorm-render/scripts/render.mjs examples/image-reveal.json --still 4 -o out/image-reveal.png
node .agents/skills/inkstorm-render/scripts/render.mjs examples/image-reveal.json -o out/image-reveal.mp4
```

## Use in Antigravity

Copy `.agents/skills/inkstorm-render` into your workspace skills folder or into `~/.gemini/config/skills/`. Ensure Node.js 20+ and ffmpeg are installed, then ask:

> Use inkstorm-render to create a 5-second brushstroke reveal from my artwork.

## Project layout

```text
index.html                         # visual showcase homepage
styles.css                         # responsive showcase layout
showcase.js                        # navigation and video behaviour
assets/
  artwork/                         # banner + four sample illustrations
  videos/                          # two MP4 demo films
  MEDIA-LICENSE.md                 # separate media usage terms
.agents/skills/inkstorm-render/    # rendering engine and Antigravity skill
examples/                          # sample scene definitions
scripts/                           # project-level scripts
README.md                          # this project overview
LICENSE                            # MIT license for software
```

## License and media rights

The Inkstorm Engine software is licensed under the [MIT License](LICENSE).

The showcase banner, illustrations and videos are **not** covered by the software MIT license. Their separate usage terms are documented in [assets/MEDIA-LICENSE.md](assets/MEDIA-LICENSE.md). Do not assume that publishing this repository grants permission to reuse or redistribute the media.
