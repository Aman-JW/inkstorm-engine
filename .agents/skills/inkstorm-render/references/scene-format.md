# Scene format

A scene is a JSON object describing a canvas, timing, camera keyframes, post-processing and ordered layers. Coordinates are pixels with the origin at the top-left; positive y moves down. Times are seconds.

## Root properties

| Property | Default | Description |
|---|---:|---|
| `width` | 1920 | Output width in pixels (2–8192). |
| `height` | 1080 | Output height in pixels (2–8192). |
| `fps` | 30 | Frame rate (1–120). |
| `duration` | 6 | Video duration in seconds (maximum 600). |
| `seed` | 7 | Deterministic random seed. |
| `background` | `#171414` | CSS hex background colour. |
| `camera` | — | Sorted keyframes with `t`, `x`, `y` and `zoom`; x/y describe the view centre. |
| `post` | — | Comic post-processing controls. |
| `layers` | `[]` | Layers drawn in array order. |

## Layer types

| Type | Required properties | Optional properties |
|---|---|---|
| `stroke` | `points` (2+ [x,y] pairs) | width, color, opacity, dry, taper, jitter |
| `ink` | `points` (2+ [x,y] pairs) | width, color, opacity, dry, taper, jitter |
| `drybrush` | `points` (2+ [x,y] pairs) | width, color, fragments |
| `wash` | `rect` [x,y,width,height] | count, angle, width, length, colors, dry |
| `hatch` | `rect` [x,y,width,height] | count, angle, length, width, color |
| `fill` | `points` (3+ [x,y] pairs) | color, opacity, rough |
| `splatter` | `at` [x,y] | radius, count, size, color, opacity |
| `image` | `src` | rect, fit (`cover` or `contain`), swipes, angle, opacity |

Every layer may use `start` (default 0), `duration` (default 0.8; 0 makes it instant), and `end` (absolute time at which it is hidden). Explicit seeds override the deterministic layer seed derived from the scene seed.

## Image layers

The image path is resolved relative to the scene JSON. Project-root paths such as `/assets/artwork/rooftop-afterglow.svg` are also supported by the local server. `cover` fills the target rectangle and crops the image UVs to prevent overflow; `contain` preserves the whole image and letterboxes within the target rectangle. Image textures are interpreted as sRGB.

## Comic post-processing

The optional `post` object supports:

- `posterize` (0–1): tonal grouping.
- `ink` (0–1): Sobel-style contour strength.
- `contrast`, `saturation`, and `warmth`: colour treatment.
- `halftone`, `grain`, `boil`, `dotSize`, and `vignette`: print and motion texture.

The image layer supplies the subject artwork. Post-processing stylizes that artwork; it does not invent detailed characters or scenes.
