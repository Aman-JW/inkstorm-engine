const LAYER_TYPES = new Set(["stroke", "ink", "drybrush", "wash", "hatch", "fill", "splatter", "image"]);

function finite(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function pointList(value, minimum, label) {
  if (!Array.isArray(value) || value.length < minimum || value.some(
    point => !Array.isArray(point) || point.length < 2 || !finite(point[0]) || !finite(point[1])
  )) {
    throw new Error(`${label} must contain at least ${minimum} finite [x, y] points`);
  }
}

function rectangle(value, label) {
  if (!Array.isArray(value) || value.length !== 4 || value.some(v => !finite(v)) || value[2] <= 0 || value[3] <= 0) {
    throw new Error(`${label} must be [x, y, width, height] with positive dimensions`);
  }
}

export function validateScene(spec) {
  if (!spec || typeof spec !== "object" || Array.isArray(spec)) {
    throw new Error("Scene must be a JSON object");
  }

  const width = spec.width ?? 1920;
  const height = spec.height ?? 1080;
  const fps = spec.fps ?? 30;
  const duration = spec.duration ?? 6;

  if (!Number.isInteger(width) || width < 2 || width > 8192) {
    throw new Error("width must be an integer between 2 and 8192");
  }
  if (!Number.isInteger(height) || height < 2 || height > 8192) {
    throw new Error("height must be an integer between 2 and 8192");
  }
  if (!Number.isInteger(fps) || fps < 1 || fps > 120) {
    throw new Error("fps must be an integer between 1 and 120");
  }
  if (!finite(duration) || duration <= 0 || duration > 600) {
    throw new Error("duration must be greater than 0 and no more than 600 seconds");
  }
  if (spec.seed !== undefined && !finite(spec.seed)) {
    throw new Error("seed must be a finite number");
  }

  if (spec.post !== undefined && (!spec.post || typeof spec.post !== "object" || Array.isArray(spec.post))) {
    throw new Error("post must be an object");
  }
  for (const [key, value] of Object.entries(spec.post ?? {})) {
    if (!finite(value)) throw new Error(`post.${key} must be a finite number`);
  }
  if (spec.post?.dotSize !== undefined && spec.post.dotSize <= 0) throw new Error("post.dotSize must be greater than 0");
  if (spec.post?.contrast !== undefined && spec.post.contrast <= 0) throw new Error("post.contrast must be greater than 0");
  if (spec.post?.boilFps !== undefined && spec.post.boilFps <= 0) throw new Error("post.boilFps must be greater than 0");

  if (spec.layers !== undefined && !Array.isArray(spec.layers)) {
    throw new Error("layers must be an array");
  }

  for (const [index, layer] of (spec.layers ?? []).entries()) {
    const label = `layers[${index}]`;
    if (!layer || typeof layer !== "object" || Array.isArray(layer)) {
      throw new Error(`${label} must be an object`);
    }
    if (!LAYER_TYPES.has(layer.type)) {
      throw new Error(`${label} has unsupported type "${layer.type}"`);
    }

    const start = layer.start ?? 0;
    const layerDuration = layer.duration ?? 0.8;
    if (!finite(start) || start < 0) throw new Error(`${label}.start must be a non-negative number`);
    if (!finite(layerDuration) || layerDuration < 0) throw new Error(`${label}.duration must be a non-negative number`);
    if (layer.end !== undefined && (!finite(layer.end) || layer.end < start)) {
      throw new Error(`${label}.end must be a number greater than or equal to start`);
    }
    if (layer.seed !== undefined && !finite(layer.seed)) throw new Error(`${label}.seed must be finite`);

    if (["stroke", "ink", "drybrush"].includes(layer.type)) pointList(layer.points, 2, `${label}.points`);
    if (layer.type === "fill") pointList(layer.points, 3, `${label}.points`);
    if (["wash", "hatch"].includes(layer.type)) rectangle(layer.rect, `${label}.rect`);
    if (layer.type === "splatter" && (!Array.isArray(layer.at) || layer.at.length < 2 || !finite(layer.at[0]) || !finite(layer.at[1]))) {
      throw new Error(`${label}.at must be a finite [x, y] point`);
    }
    if (layer.type === "image") {
      if (typeof layer.src !== "string" || !layer.src.trim()) throw new Error(`${label}.src must be a non-empty image path`);
      if (layer.rect !== undefined) rectangle(layer.rect, `${label}.rect`);
      if (layer.fit !== undefined && !["cover", "contain"].includes(layer.fit)) {
        throw new Error(`${label}.fit must be "cover" or "contain"`);
      }
      if (layer.swipes !== undefined && (!finite(layer.swipes) || layer.swipes < 1)) {
        throw new Error(`${label}.swipes must be at least 1`);
      }
    }
  }

  if (spec.camera !== undefined) {
    if (!Array.isArray(spec.camera) || spec.camera.length === 0) {
      throw new Error("camera must be a non-empty array of keyframes");
    }
    let previousTime = -Infinity;
    for (const [index, key] of spec.camera.entries()) {
      if (!key || !finite(key.t) || key.t < 0 || key.t < previousTime) {
        throw new Error(`camera[${index}].t must be finite, non-negative, and sorted`);
      }
      for (const axis of ["x", "y", "zoom"]) {
        if (key[axis] !== undefined && !finite(key[axis])) throw new Error(`camera[${index}].${axis} must be finite`);
      }
      if (key.zoom !== undefined && key.zoom <= 0) throw new Error(`camera[${index}].zoom must be greater than 0`);
      previousTime = key.t;
    }
  }

  return spec;
}
