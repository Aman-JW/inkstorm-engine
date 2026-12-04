# Scene format

A scene is a JSON object with canvas dimensions, frame rate, duration, background, optional camera keyframes, post-processing settings and ordered layers.

## Root properties

- `width`, `height`: output dimensions in pixels.
- `fps`: frames per second.
- `duration`: duration in seconds.
- `seed`: deterministic random seed.
- `background`: CSS hex colour.
- `camera`: keyframes with `t`, `x`, `y` and `zoom`.
- `post`: post-processing controls.
- `layers`: ordered layer list.

## Layers

- `stroke`: a tapered brush stroke using `points`, `width`, `color`, `dry`, `taper` and `jitter`.
- `ink`: a dark tapered line.
- `drybrush`: fragmented parallel marks around a path.
- `wash`: randomized broad strokes inside `rect`.
- `hatch`: parallel ink marks inside `rect`.
- `fill`: rough polygon fill using `points`.
- `splatter`: paint droplets around `at`.
- `image`: an image at `src`, optionally cropped with `rect` and `fit`; supports swipe reveal through `swipes` and `angle`.

## Timing

Each layer supports `start`, `duration`, and optional `end`. Layers reveal in scene order. Camera keyframes are smoothly interpolated.

## Comic post-processing

The optional `post` object supports `posterize` (0-1), `ink` (0-1), `contrast` (typically 1.0-1.3), `saturation` (typically 1.0-1.2), `warmth` (subtle warm tint), `halftone`, `grain`, `boil`, `dotSize`, and `vignette`. The `image` layer supplies the actual subject; post-processing stylizes it but does not synthesize new objects or characters.
