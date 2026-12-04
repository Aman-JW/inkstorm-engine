---
name: inkstorm-render
description: Renders videos and stills in the Inkstorm art style (acrylic brushstrokes, dry brush, ink outlines, splatter, halftone, paper grain) using Three.js. Use when asked for an Inkstorm or painted comic-poster video, brushstroke title card, brush-reveal of an illustration, or animated paint transition.
---

# Inkstorm Render

Turns a JSON scene file into an MP4 or PNG. Run all commands from this skill folder.

## Setup (once)

Needs Node 18+ and `ffmpeg` on PATH.

    npm install
    npx playwright install chromium

## Choose an approach

- **User has an illustration** (character art, poster): copy `examples/image-reveal.json`, put the image beside it, set `src`, and set `width`/`height` to the image's aspect ratio. This preserves the artwork's detail.
- **Titles, backgrounds, transitions**: copy `examples/brush-title.json` and compose procedural layers.
- **A detailed character from scratch**: procedural layers will not produce illustration-quality figures. Ask for artwork, then use the image approach.

## Workflow

1. Write the scene JSON in the user's project (do not overwrite the examples).
2. Check stills at a few times:
   `node scripts/render.mjs scene.json --still 2.5 -o out/check.png`
3. Fix composition, then render:
   `node scripts/render.mjs scene.json -o out/video.mp4`
4. Live preview (optional): `node scripts/server.mjs scene.json`.

Scene format and layer options: `references/scene-format.md`.

## Style rules

- Palette: ink `#171010`, deep red `#7d1214`, red `#b3201b`, vermilion `#e54825`, orange `#f59a1f`, cream `#f6e3b8`.
- Layer order: wash (background), large strokes/fills, drybrush, ink, hatch, splatter.
- Paint diagonally (about -30 to -45 degrees) and keep one dominant direction.
- Stagger `start` times so paint builds up; finish by about 70% of the duration and hold.

## Constraints

- Keep `seed` fixed so re-renders are identical.
- `image.src` must be inside the scene file's folder (or a subfolder).
- Video has no audio; add it afterwards with ffmpeg.
