import * as THREE from "three";
import { strokeMesh } from "./strokes.js";
import { VERT, IMAGE_FRAG } from "./shaders.js";
import { rng, clamp01 } from "./random.js";

function sequence(meshes, overlap = 0.6) {
  const group = new THREE.Group();
  meshes.forEach(mesh => group.add(mesh));
  const count = meshes.length;
  const span = count <= 1 ? 1 : 1 / (1 + (count - 1) * (1 - overlap));

  return {
    object: group,
    update(progress) {
      meshes.forEach((mesh, index) => {
        mesh.material.uniforms.reveal.value = clamp01(
          (progress - index * span * (1 - overlap)) / span
        );
      });
    }
  };
}

const offsetPath = (points, dx, dy) => points.map(point => [point[0] + dx, point[1] + dy]);

function normalOf(points) {
  const first = points[0];
  const last = points[points.length - 1];
  const length = Math.hypot(last[0] - first[0], last[1] - first[1]) || 1;
  return [-(last[1] - first[1]) / length, (last[0] - first[0]) / length];
}

export const builders = {
  stroke: spec => sequence([strokeMesh(spec.points, spec)]),

  ink: spec => sequence([strokeMesh(spec.points, {
    width: 8,
    color: "#120d0b",
    dry: 0,
    taper: "ink",
    jitter: 0.25,
    ...spec
  })]),

  drybrush(spec) {
    const random = rng(spec.seed);
    const [normalX, normalY] = normalOf(spec.points);
    const spread = spec.width ?? 90;
    const fragments = spec.fragments ?? 14;

    const meshes = Array.from({ length: fragments }, (_, index) => {
      const offset = (random() - 0.5) * spread;
      return strokeMesh(offsetPath(spec.points, normalX * offset, normalY * offset), {
        color: spec.color ?? "#151515",
        width: spread * (0.05 + random() * 0.18),
        opacity: 0.5 + random() * 0.5,
        dry: 0.45 + random() * 0.3,
        seed: spec.seed + index * 13
      });
    });
    return sequence(meshes, 0.9);
  },

  wash(spec) {
    const random = rng(spec.seed);
    const [x, y, width, height] = spec.rect;
    const count = spec.count ?? 30;
    const angle = (spec.angle ?? -35) * Math.PI / 180;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const colors = spec.colors ?? ["#b3201b", "#e54825", "#f59a1f", "#f6d9a0"];

    const meshes = Array.from({ length: count }, (_, index) => {
      const centerX = x + random() * width;
      const centerY = y + random() * height;
      const length = (spec.length ?? 600) * (0.5 + random());
      const bend = (random() - 0.5) * length * 0.12;
      return strokeMesh([
        [centerX - dx * length / 2, centerY - dy * length / 2],
        [centerX - dy * bend, centerY + dx * bend],
        [centerX + dx * length / 2, centerY + dy * length / 2]
      ], {
        color: colors[Math.floor(random() * colors.length)],
        width: (spec.width ?? 130) * (0.4 + random()),
        dry: (spec.dry ?? 0.3) * (0.5 + random()),
        seed: spec.seed + index * 31
      });
    });
    return sequence(meshes, 0.85);
  },

  hatch(spec) {
    const random = rng(spec.seed);
    const [x, y, width, height] = spec.rect;
    const count = spec.count ?? 24;
    const angle = (spec.angle ?? -55) * Math.PI / 180;
    const length = spec.length ?? 90;
    const meshes = Array.from({ length: count }, (_, index) => {
      const centerX = x + (index + random() * 0.6) / Math.max(count, 1) * width;
      const centerY = y + random() * height;
      const halfLength = length * (0.6 + random() * 0.8) / 2;
      return strokeMesh([
        [centerX - Math.cos(angle) * halfLength, centerY - Math.sin(angle) * halfLength],
        [centerX + Math.cos(angle) * halfLength, centerY + Math.sin(angle) * halfLength]
      ], {
        color: spec.color ?? "#120d0b",
        width: spec.width ?? 5,
        dry: 0.1,
        taper: "ink",
        seed: spec.seed + index
      });
    });
    return sequence(meshes, 0.85);
  },

  fill(spec) {
    const random = rng(spec.seed);
    const roughness = spec.rough ?? 5;
    const points = [];

    spec.points.forEach((point, index) => {
      const next = spec.points[(index + 1) % spec.points.length];
      const steps = Math.max(1, Math.ceil(Math.hypot(next[0] - point[0], next[1] - point[1]) / 22));
      for (let step = 0; step < steps; step++) {
        const t = step / steps;
        points.push(new THREE.Vector2(
          point[0] + (next[0] - point[0]) * t + (random() - 0.5) * roughness,
          point[1] + (next[1] - point[1]) * t + (random() - 0.5) * roughness
        ));
      }
    });

    const material = new THREE.MeshBasicMaterial({
      color: spec.color ?? "#151515",
      transparent: true,
      depthTest: false,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(points)), material);
    return {
      object: mesh,
      update(progress) {
        material.opacity = (spec.opacity ?? 1) * clamp01(progress);
        mesh.visible = progress > 0;
      }
    };
  },

  splatter(spec) {
    const random = rng(spec.seed);
    const [centerX, centerY] = spec.at;
    const radius = spec.radius ?? 160;
    const count = spec.count ?? 90;
    const group = new THREE.Group();
    const material = new THREE.MeshBasicMaterial({
      color: spec.color ?? "#120d0b",
      transparent: true,
      opacity: spec.opacity ?? 1,
      depthTest: false,
      side: THREE.DoubleSide
    });

    for (let index = 0; index < count; index++) {
      const angle = random() * Math.PI * 2;
      const distance = Math.pow(random(), 0.7) * radius;
      const size = (spec.size ?? 9) * Math.pow(random(), 2.5) + 1;
      const dot = new THREE.Mesh(new THREE.CircleGeometry(size, 9), material);
      dot.position.set(centerX + Math.cos(angle) * distance, centerY + Math.sin(angle) * distance, 0);
      dot.rotation.z = angle;
      dot.scale.x = 1 + random() * 1.6;
      group.add(dot);
    }

    return {
      object: group,
      update(progress) {
        group.children.forEach((dot, index) => {
          dot.visible = index < progress * count;
        });
      }
    };
  },

  async image(spec, scene) {
    const texture = await new THREE.TextureLoader().loadAsync(spec.src);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.needsUpdate = true;

    const [x, y, boxWidth, boxHeight] = spec.rect ?? [0, 0, scene.width, scene.height];
    const imageAspect = texture.image.width / texture.image.height;
    const boxAspect = boxWidth / boxHeight;
    const fit = spec.fit ?? "cover";
    let planeWidth = boxWidth;
    let planeHeight = boxHeight;
    let uvX = 0;
    let uvY = 0;
    let uvWidth = 1;
    let uvHeight = 1;

    if (fit === "cover") {
      if (imageAspect > boxAspect) {
        uvWidth = boxAspect / imageAspect;
        uvX = (1 - uvWidth) / 2;
      } else if (imageAspect < boxAspect) {
        uvHeight = imageAspect / boxAspect;
        uvY = (1 - uvHeight) / 2;
      }
    } else if (imageAspect > boxAspect) {
      planeHeight = boxWidth / imageAspect;
    } else {
      planeWidth = boxHeight * imageAspect;
    }

    const material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: IMAGE_FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        map: { value: texture },
        uvRect: { value: new THREE.Vector4(uvX, uvY, uvWidth, uvHeight) },
        reveal: { value: 1 },
        opacity: { value: spec.opacity ?? 1 },
        seed: { value: spec.seed % 101 },
        swipes: { value: spec.swipes ?? 7 },
        angle: { value: (spec.angle ?? 35) * Math.PI / 180 },
        aspect: { value: planeWidth / planeHeight }
      }
    });

    const geometry = new THREE.PlaneGeometry(planeWidth, planeHeight);
    // Scene coordinates are y-down; invert V so artwork remains upright.
    const uv = geometry.attributes.uv;
    for (let index = 0; index < uv.count; index++) uv.setY(index, 1 - uv.getY(index));
    uv.needsUpdate = true;

    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x + boxWidth / 2, y + boxHeight / 2, 0);
    return {
      object: mesh,
      update(progress) {
        material.uniforms.reveal.value = clamp01(progress);
      }
    };
  }
};
