import * as THREE from 'three';
import { builders } from './layers.js';
import { VERT, POST_FRAG } from './shaders.js';
import { ease, clamp01 } from './random.js';

THREE.ColorManagement.enabled = true;

export async function createEngine(spec, canvas) {
  const W = spec.width ?? 1920, H = spec.height ?? 1080;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(spec.background ?? '#171414');
  const camera = new THREE.OrthographicCamera(-W / 2, W / 2, -H / 2, H / 2, -1000, 1000);

  const layers = [];
  for (const [i, s] of (spec.layers ?? []).entries()) {
    const build = builders[s.type];
    if (!build) throw new Error(`layer ${i}: unknown type "${s.type}"`);
    const layer = await build({ seed: (spec.seed ?? 7) * 1000 + i * 97, ...s }, { width: W, height: H });
    layer.object.traverse(o => { o.renderOrder = i; o.frustumCulled = false; });
    scene.add(layer.object);
    layers.push({ ...layer, spec: s });
  }

  const target = new THREE.WebGLRenderTarget(W, H, { samples: 4 });
  const post = spec.post ?? {};
  const uniforms = {
    map: { value: target.texture }, res: { value: new THREE.Vector2(W, H) }, frameSeed: { value: 0 },
    grain: { value: post.grain ?? .10 }, halftone: { value: post.halftone ?? .28 },
    boil: { value: post.boil ?? 1.2 }, dot_: { value: post.dotSize ?? 5.5 }, vignette: { value: post.vignette ?? .18 },
    posterize: { value: post.posterize ?? .42 }, ink: { value: post.ink ?? .48 },
    contrast: { value: post.contrast ?? 1.12 }, saturation: { value: post.saturation ?? 1.08 },
    warmth: { value: post.warmth ?? .12 }
  };
  const postScene = new THREE.Scene();
  postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: POST_FRAG, uniforms, depthTest: false })));
  const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const keys = spec.camera ?? [{ t: 0 }];
  function placeCamera(t) {
    let a = keys[0], b = keys[0];
    for (const k of keys) { if (k.t <= t) a = b = k; else { b = k; break; } }
    const u = a === b ? 0 : clamp01((t - a.t) / (b.t - a.t));
    const f = u * u * (3 - 2 * u);
    const get = (k, n, d) => k[n] ?? d;
    const mix = (n, d) => get(a, n, d) + (get(b, n, d) - get(a, n, d)) * f;
    camera.position.set(mix('x', W / 2), mix('y', H / 2), 10);
    camera.zoom = mix('zoom', 1);
    camera.updateProjectionMatrix();
  }

  return {
    width: W, height: H, fps: spec.fps ?? 30, duration: spec.duration ?? 6,
    renderAt(t) {
      for (const l of layers) {
        const { start = 0, duration = .8, end } = l.spec;
        const p = duration <= 0 ? (t >= start ? 1 : 0) : ease((t - start) / duration);
        l.object.visible = t >= start && (end === undefined || t < end);
        if (l.object.visible) l.update(p);
      }
      placeCamera(t);
      uniforms.frameSeed.value = Math.floor(t * (post.boilFps ?? 10)) % 64;
      renderer.setRenderTarget(target); renderer.render(scene, camera);
      renderer.setRenderTarget(null); renderer.render(postScene, postCam);
    }
  };
}
