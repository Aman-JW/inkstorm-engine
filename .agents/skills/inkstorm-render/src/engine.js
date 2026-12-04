import * as THREE from "three";
import { builders } from "./layers.js";
import { VERT, POST_FRAG } from "./shaders.js";
import { ease, clamp01 } from "./random.js";
import { validateScene } from "./scene.js";

THREE.ColorManagement.enabled = true;

function disposeScene(root) {
  const disposedMaterials = new Set();
  const disposedTextures = new Set();

  root.traverse(object => {
    object.geometry?.dispose();
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) {
      if (!material || disposedMaterials.has(material)) continue;
      disposedMaterials.add(material);
      for (const uniform of Object.values(material.uniforms ?? {})) {
        const texture = uniform?.value;
        if (texture?.isTexture && !disposedTextures.has(texture)) {
          disposedTextures.add(texture);
          texture.dispose();
        }
      }
      material.dispose();
    }
  });
}

export async function createEngine(inputSpec, canvas) {
  const spec = validateScene(inputSpec);
  if (!canvas) throw new Error("A canvas element is required");

  const width = spec.width ?? 1920;
  const height = spec.height ?? 1080;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(spec.background ?? "#171414");
  // Reversed top/bottom bounds make the documented scene coordinates y-down.
  const camera = new THREE.OrthographicCamera(
    -width / 2, width / 2, -height / 2, height / 2, -1000, 1000
  );

  const layers = [];
  try {
    for (const [index, layerSpec] of (spec.layers ?? []).entries()) {
      const build = builders[layerSpec.type];
      const layerSeed = (spec.seed ?? 7) * 1000 + index * 97;
      const layer = await build({ seed: layerSeed, ...layerSpec }, { width, height });
      layer.object.traverse(object => {
        object.renderOrder = index;
        object.frustumCulled = false;
      });
      scene.add(layer.object);
      layers.push({ ...layer, spec: layerSpec });
    }

    const target = new THREE.WebGLRenderTarget(width, height, { samples: 4 });
    const post = spec.post ?? {};
    const uniforms = {
      map: { value: target.texture },
      res: { value: new THREE.Vector2(width, height) },
      frameSeed: { value: 0 },
      grain: { value: post.grain ?? 0.10 },
      halftone: { value: post.halftone ?? 0.28 },
      boil: { value: post.boil ?? 1.2 },
      dot_: { value: post.dotSize ?? 5.5 },
      vignette: { value: post.vignette ?? 0.18 },
      posterize: { value: post.posterize ?? 0.42 },
      ink: { value: post.ink ?? 0.48 },
      contrast: { value: post.contrast ?? 1.12 },
      saturation: { value: post.saturation ?? 1.08 },
      warmth: { value: post.warmth ?? 0.12 }
    };

    const postScene = new THREE.Scene();
    const postMaterial = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: POST_FRAG,
      uniforms,
      depthTest: false,
      depthWrite: false
    });
    postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMaterial));
    const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const cameraKeys = spec.camera ?? [{ t: 0 }];
    const get = (key, name, fallback) => key[name] ?? fallback;

    function placeCamera(time) {
      let from = cameraKeys[0];
      let to = cameraKeys[0];
      for (const key of cameraKeys) {
        if (key.t <= time) from = to = key;
        else {
          to = key;
          break;
        }
      }
      const progress = from === to ? 0 : clamp01((time - from.t) / (to.t - from.t));
      const eased = progress * progress * (3 - 2 * progress);
      const mix = (name, fallback) =>
        get(from, name, fallback) + (get(to, name, fallback) - get(from, name, fallback)) * eased;

      camera.position.set(mix("x", width / 2), mix("y", height / 2), 10);
      camera.zoom = mix("zoom", 1);
      camera.updateProjectionMatrix();
    }

    let disposed = false;
    return {
      width,
      height,
      fps: spec.fps ?? 30,
      duration: spec.duration ?? 6,
      renderAt(time) {
        if (disposed) throw new Error("This Inkstorm engine has been disposed");
        if (!Number.isFinite(time)) throw new Error("Render time must be finite");
        const frameTime = Math.max(0, time);

        for (const layer of layers) {
          const { start = 0, duration = 0.8, end } = layer.spec;
          const progress = duration <= 0 ? (frameTime >= start ? 1 : 0) : ease((frameTime - start) / duration);
          layer.object.visible = frameTime >= start && (end === undefined || frameTime < end);
          if (layer.object.visible) layer.update(progress);
        }

        placeCamera(frameTime);
        uniforms.frameSeed.value = Math.floor(frameTime * (post.boilFps ?? 10)) % 64;
        renderer.setRenderTarget(target);
        renderer.render(scene, camera);
        renderer.setRenderTarget(null);
        renderer.render(postScene, postCamera);
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        disposeScene(scene);
        disposeScene(postScene);
        target.dispose();
        renderer.dispose();
      }
    };
  } catch (error) {
    disposeScene(scene);
    renderer.dispose();
    throw error;
  }
}
