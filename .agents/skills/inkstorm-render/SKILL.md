---
name: inkstorm-render
description: Renders stills and videos in the Inkstorm brushstroke and comic-poster style using Three.js. Use for image reveals, brush-title cards, illustrated transitions, and painted motion studies.
---

# Inkstorm Render

Inkstorm turns a JSON scene into a PNG still or MP4. Run commands from this skill folder.

## Requirements

- Node.js 20 or newer.
- ffmpeg on PATH for MP4 output.
- Chromium installed by Playwright.

## Setup

    npm ci
    npx playwright install chromium

## Choose an approach

- **User has an illustration:** copy `examples/image-reveal.json`, set `image.src` to the supplied artwork, and set the scene dimensions to the intended output aspect ratio. The renderer preserves the original artwork and applies a brush reveal and comic treatment.
- **Titles, backgrounds, and transitions:** copy `examples/brush-title.json` and compose procedural layers.
- **A detailed character from scratch:** procedural layers do not create illustration-quality figures. Generate or supply the artwork first, then use the image layer.

## Workflow

1. Create a new scene JSON; do not overwrite the included examples.
2. Validate it and check still frames:

       npm test
       node scripts/render.mjs path/to/scene.json --still 2.5 -o out/check.png

3. Adjust the composition and render the video:

       node scripts/render.mjs path/to/scene.json -o out/video.mp4

4. For a live preview:

       node scripts/server.mjs path/to/scene.json

Scene format: `references/scene-format.md`.

## Style guidance

- Palette: ink `#171010`, deep red `#7d1214`, red `#b3201b`, vermilion `#e54825`, orange `#f59a1f`, cream `#f6e3b8`.
- Layer order: wash, large strokes/fills, drybrush, ink, hatch, splatter.
- Use a dominant diagonal direction and stagger layer start times.
- Finish the reveal before the final part of the clip so the completed image has time to hold.

## Constraints

- Keep the scene seed fixed for repeatable output.
- Project-root asset paths such as `/assets/...` work with the bundled local server.
- Output videos have no audio; add a soundtrack separately with ffmpeg.
