# Scene format

Coordinates are pixels, origin top-left, y down. Times are seconds.

## Top level
| key | default | meaning |
|---|---|---|
| width, height | 1920, 1080 | output size |
| fps, duration | 30, 6 | timing |
| seed | 7 | randomness |
| background | #171414 | clear colour |
| camera | none | keyframes {t, x, y, zoom}; x,y = view centre |
| post | | grain .13, halftone .22, dotSize 7, boil 2.5 (px wobble), boilFps 10, vignette .3 |
| layers | [] | drawn in order |

## Every layer
`type`, `start` (0), `duration` (0.8; 0 = instant), `end` (optional, hides layer), `seed` (optional).

## Types
| type | required | options |
|---|---|---|
| stroke | points [[x,y],...] (2+) | width, color, opacity, dry 0-1, taper brush/ink/flat, jitter |
| ink | points | same as stroke; thin black pointed line |
| drybrush | points | width (spread), color, fragments |
| wash | rect [x,y,w,h] | count, angle, width, length, colors[], dry |
| hatch | rect | count, angle, length, width, color |
| fill | points (polygon) | color, opacity, rough |
| splatter | at [x,y] | radius, count, size, color, opacity |
| image | src | rect, fit cover/contain, swipes, angle, opacity |

To add a type, add a builder in `src/layers.js` returning `{ object, update(progress) }`.
