/**
 * A dusk landscape rendered behind the whole site: scanned rocks and trees
 * (Poly Haven, CC0) on rolling ground under a dusk sky. The camera walks
 * forward through it as the page scrolls.
 *
 * Models live in public/models and were shrunk for the web from the
 * Poly Haven originals (island_tree_02, namaqualand_boulder_05,
 * moon_rock_01, moon_rock_03).
 */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export interface LandscapeOptions {
  reducedMotion: boolean;
  lowPower: boolean;
  onReady?: () => void;
}

export interface Landscape {
  dispose(): void;
}

/* ---------------------------------------------------------------- noise */

function hash2(x: number, y: number) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** Value noise; with `period`, it tiles seamlessly every `period` units. */
function noise(x: number, y: number, period = 0) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const wrap = (v: number) => (period ? ((v % period) + period) % period : v);
  const a = hash2(wrap(xi), wrap(yi));
  const b = hash2(wrap(xi + 1), wrap(yi));
  const c = hash2(wrap(xi), wrap(yi + 1));
  const d = hash2(wrap(xi + 1), wrap(yi + 1));
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number, octaves: number, period = 0) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise(x * freq, y * freq, period ? period * freq : 0);
    amp *= 0.5;
    freq *= 2;
  }
  return sum;
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------------------------------------------------------- sky */

/** A tiling cloud texture (fbm), generated once. */
function cloudTexture(size: number) {
  const data = new Uint8Array(size * size * 4);
  const P = 6;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const v = fbm((x / size) * P, (y / size) * P, 5, P);
      const i = (y * size + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = v * 255;
      data[i + 3] = 255;
    }
  }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

/**
 * A cheap dusk sky: colour gradient, sun disc and glow, and soft clouds
 * projected from a tiling texture. (three's physical Sky shader was too slow
 * on integrated graphics.)
 */
function buildSky(sunDir: THREE.Vector3, clouds: number) {
  const tex = cloudTexture(256);
  const uniforms = {
    uSun: { value: sunDir.clone() },
    uClouds: { value: tex },
    uCloudAmt: { value: clouds },
    uTime: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = position;
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun;
      uniform sampler2D uClouds;
      uniform float uCloudAmt;
      uniform float uTime;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;
        float t = clamp(h, 0.0, 1.0);
        vec3 zenith = vec3(0.03, 0.045, 0.14);
        vec3 mid = vec3(0.17, 0.17, 0.38);
        vec3 horizon = vec3(1.05, 0.52, 0.29);
        vec3 col = mix(horizon, mid, smoothstep(0.0, 0.22, t));
        col = mix(col, zenith, smoothstep(0.2, 0.8, t));
        float sd = max(dot(d, uSun), 0.0);
        col += vec3(1.3, 0.6, 0.22) * pow(sd, 5.0) * 0.55 * (1.0 - smoothstep(0.0, 0.45, t));
        col += vec3(1.6, 0.9, 0.5) * pow(sd, 80.0) * 1.1;
        col += vec3(5.0, 3.2, 1.7) * smoothstep(0.99955, 0.9998, sd);
        if (h < 0.0) col = mix(horizon * 0.45, vec3(0.08, 0.075, 0.085), smoothstep(0.0, 0.06, -h));
        if (h > 0.0 && uCloudAmt > 0.0) {
          vec2 uv = d.xz / (h + 0.1) * 0.16 + vec2(uTime * 0.0025, uTime * 0.001);
          float c = texture2D(uClouds, uv).r * 0.7 + texture2D(uClouds, uv * 2.3 + 0.37).r * 0.3;
          float cov = smoothstep(0.48, 0.78, c) * uCloudAmt * smoothstep(0.0, 0.1, h);
          vec3 lit = vec3(1.35, 0.62, 0.36) * (0.35 + pow(sd, 2.0) * 1.2);
          vec3 cloud = mix(vec3(0.13, 0.12, 0.2), lit, 0.35 + 0.65 * (1.0 - t));
          col = mix(col, cloud, cov * 0.9);
        }
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 24), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  return {
    mesh,
    uniforms,
    dispose() {
      mesh.geometry.dispose();
      material.dispose();
      tex.dispose();
    },
  };
}

/* ---------------------------------------------------------------- terrain */

const PATH_START = 6;
const PATH_LENGTH = 72;

/** Rolling ground, flatter along the walking path (x ≈ 0). */
function groundHeight(x: number, z: number) {
  const rolling = (fbm(x * 0.035 + 11, z * 0.035 - 7, 4) - 0.5) * 7;
  const detail = (fbm(x * 0.4, z * 0.4, 3) - 0.5) * 0.25;
  const away = Math.min(1, Math.abs(x) / 9);
  const pathBlend = 0.25 + 0.75 * away * away;
  return rolling * pathBlend + detail - 0.4;
}

/** A tiling ground texture: dry soil, grit, dark patches and faint grass. */
function groundTextures(size: number) {
  const color = new Uint8Array(size * size * 4);
  const normal = new Uint8Array(size * size * 4);
  const height = new Float32Array(size * size);
  const P = 8; // noise period in lattice cells, so the texture tiles
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * P;
      const v = (y / size) * P;
      const base = fbm(u, v, 5, P);
      const patches = fbm(u * 0.5 + 3.1, v * 0.5 + 1.7, 3, P / 2);
      const grit = hash2(x, y);
      const pebble = fbm(u * 6, v * 6, 2, P * 6);
      height[y * size + x] = base * 0.6 + pebble * 0.35 + grit * 0.05;

      // soil: grey-brown, darker in hollows, greener in patches
      let r = 92 + base * 60;
      let g = 84 + base * 52;
      let b = 72 + base * 44;
      const grass = Math.max(0, patches - 0.52) * 3.2;
      r = r * (1 - grass * 0.45) + 58 * grass * 0.45;
      g = g * (1 - grass * 0.45) + 74 * grass * 0.45;
      b = b * (1 - grass * 0.45) + 40 * grass * 0.45;
      const shade = 0.78 + grit * 0.32;
      const stone = pebble > 0.62 ? 1.18 : 1;
      const i = (y * size + x) * 4;
      color[i] = Math.min(255, r * shade * stone);
      color[i + 1] = Math.min(255, g * shade * stone);
      color[i + 2] = Math.min(255, b * shade * stone);
      color[i + 3] = 255;
    }
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const h = (xx: number, yy: number) =>
        height[((yy + size) % size) * size + ((xx + size) % size)];
      const dx = (h(x + 1, y) - h(x - 1, y)) * 6;
      const dy = (h(x, y + 1) - h(x, y - 1)) * 6;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * size + x) * 4;
      normal[i] = ((-dx / len) * 0.5 + 0.5) * 255;
      normal[i + 1] = ((-dy / len) * 0.5 + 0.5) * 255;
      normal[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      normal[i + 3] = 255;
    }
  }
  const make = (data: Uint8Array, srgb: boolean) => {
    const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };
  return { map: make(color, true), normalMap: make(normal, false) };
}

function buildGround(lowPower: boolean) {
  const size = 260;
  const seg = lowPower ? 140 : 220;
  const geo = new THREE.PlaneGeometry(size, size, seg, seg);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0, -PATH_LENGTH / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, groundHeight(x, z));
    // large-scale colour variation so the tiling never shows
    const m = 0.72 + fbm(x * 0.05 + 40, z * 0.05 + 9, 3) * 0.5;
    colors[i * 3] = m;
    colors[i * 3 + 1] = m * (0.98 + fbm(x * 0.08, z * 0.08, 2) * 0.06);
    colors[i * 3 + 2] = m * 0.96;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const { map, normalMap } = groundTextures(lowPower ? 256 : 512);
  const tiles = size / 7;
  map.repeat.set(tiles, tiles);
  normalMap.repeat.set(tiles, tiles);
  const mat = new THREE.MeshStandardMaterial({
    map,
    normalMap,
    normalScale: new THREE.Vector2(1.4, 1.4),
    roughness: 1,
    metalness: 0,
    vertexColors: true,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return mesh;
}

/* ---------------------------------------------------------------- models */

interface Part {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
}

/**
 * Turn a loaded glTF into plain float geometry in the model's own space.
 * The files are quantized (int16 positions with a node scale), and baking
 * the node transform lets every part be instanced directly.
 */
function partsOf(root: THREE.Object3D): Part[] {
  root.updateMatrixWorld(true);
  const parts: Part[] = [];
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    const src = mesh.geometry;
    const geo = new THREE.BufferGeometry();
    for (const name of Object.keys(src.attributes)) {
      const a = src.attributes[name] as THREE.BufferAttribute;
      const out = new Float32Array(a.count * a.itemSize);
      for (let i = 0; i < a.count; i++) {
        out[i * a.itemSize] = a.getX(i);
        if (a.itemSize > 1) out[i * a.itemSize + 1] = a.getY(i);
        if (a.itemSize > 2) out[i * a.itemSize + 2] = a.getZ(i);
      }
      geo.setAttribute(name, new THREE.BufferAttribute(out, a.itemSize));
    }
    if (src.index) geo.setIndex(src.index);
    geo.applyMatrix4(mesh.matrixWorld);
    geo.computeBoundingSphere();
    parts.push({ geometry: geo, material: mesh.material as THREE.Material });
  });
  return parts;
}

/** Gentle wind on leaves and twigs: sway grows with height, phase per tree. */
function addWind(material: THREE.Material, time: { value: number }, strength: number) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uTime;")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        {
          float phase = 0.0;
          #ifdef USE_INSTANCING
            phase = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.21;
          #endif
          float h = clamp(position.y / 3.4, 0.0, 1.0);
          float gust = 0.6 + 0.4 * sin(uTime * 0.35 + phase);
          float s = ${strength.toFixed(3)} * h * h * gust;
          transformed.x += s * sin(uTime * 1.7 + phase + position.y * 1.3);
          transformed.z += s * 0.7 * cos(uTime * 1.3 + phase + position.x * 1.9);
          transformed.y += s * 0.25 * sin(uTime * 2.3 + position.x * 4.0 + position.z * 3.0);
        }`
      );
  };
  material.needsUpdate = true;
}

interface Placement {
  x: number;
  z: number;
  scale: number;
  yaw: number;
  tilt?: number;
  sink?: number;
}

/**
 * Instance a model at each placement, split into chunks along the path so
 * the ones behind the camera are culled.
 */
function instance(parts: Part[], placements: Placement[], shadows: boolean, chunk = 18) {
  const group = new THREE.Group();
  const buckets = new Map<number, Placement[]>();
  for (const p of placements) {
    const k = Math.floor(-p.z / chunk);
    if (!buckets.has(k)) buckets.set(k, []);
    buckets.get(k)!.push(p);
  }
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const v = new THREE.Vector3();
  const s = new THREE.Vector3();
  for (const list of buckets.values()) {
    for (const part of parts) {
      const inst = new THREE.InstancedMesh(part.geometry, part.material, list.length);
      list.forEach((p, i) => {
        e.set(p.tilt ?? 0, p.yaw, (p.tilt ?? 0) * 0.6);
        q.setFromEuler(e);
        v.set(p.x, groundHeight(p.x, p.z) - (p.sink ?? 0) * p.scale, p.z);
        s.setScalar(p.scale);
        inst.setMatrixAt(i, m.compose(v, q, s));
      });
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      inst.castShadow = shadows;
      inst.receiveShadow = true;
      group.add(inst);
    }
  }
  return group;
}

function layout(lowPower: boolean) {
  const rand = mulberry32(20261223);
  const r = (a: number, b: number) => a + rand() * (b - a);
  const trees: Placement[] = [];
  const boulders: Placement[] = [];
  const stonesA: Placement[] = [];
  const stonesB: Placement[] = [];
  const pebbles: Placement[] = [];
  const end = -PATH_LENGTH - 30;

  // Trees: a loose double row framing the path, a few further out for depth.
  // Each tree is ~100k vertices, so the count is kept low.
  const treeStep = lowPower ? 14 : 10;
  for (let z = 0; z > end; z -= treeStep * r(0.8, 1.2)) {
    for (const side of [-1, 1]) {
      if (rand() < 0.2) continue;
      trees.push({ x: side * r(4.5, 10), z: z + r(-2, 2), scale: r(1.4, 2.1), yaw: r(0, Math.PI * 2) });
    }
    if (!lowPower && rand() < 0.5) {
      const side = rand() < 0.5 ? -1 : 1;
      trees.push({ x: side * r(15, 26), z: z + r(-3, 3), scale: r(1.8, 2.6), yaw: r(0, Math.PI * 2) });
    }
  }
  // Boulders close to the path, like the stone in the reference photo.
  for (let z = 0; z > end; z -= r(5, 10)) {
    const side = rand() < 0.5 ? -1 : 1;
    boulders.push({
      x: side * r(2.2, 6.5),
      z,
      scale: r(0.8, 2.2),
      yaw: r(0, Math.PI * 2),
      tilt: r(-0.12, 0.12),
      sink: 0.12,
    });
  }
  // Feature stones: big grey rocks right beside the path, passed while scrolling.
  for (let z = 1, i = 0; z > end; z -= r(7, 11), i++) {
    const side = i % 2 ? 1 : -1;
    const p = { x: side * r(2.3, 4.2), z, scale: r(7, 11), yaw: r(0, 6.28), tilt: r(-0.15, 0.15), sink: 0.012 };
    (i % 2 ? stonesA : stonesB).push(p);
  }
  // Medium stones and a scatter of small ones on the ground.
  for (let i = 0; i < (lowPower ? 24 : 44); i++) {
    const p = { x: r(-14, 14), z: r(end, 4), scale: r(3, 8), yaw: r(0, 6.28), tilt: r(-0.3, 0.3), sink: 0.01 };
    (i % 2 ? stonesA : stonesB).push(p);
  }
  // Pebbles use an 800-vertex version of the rock.
  for (let i = 0; i < (lowPower ? 220 : 460); i++) {
    const x = rand() < 0.6 ? r(-3.5, 3.5) : r(-20, 20);
    pebbles.push({ x, z: r(end, 6), scale: r(0.8, 3), yaw: r(0, 6.28), tilt: r(-0.5, 0.5), sink: 0.005 });
  }
  return { trees, boulders, stonesA, stonesB, pebbles };
}

/* ---------------------------------------------------------------- scene */

export function createLandscape(canvas: HTMLCanvasElement, opts: LandscapeOptions): Landscape {
  const { reducedMotion, lowPower } = opts;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !lowPower,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.78;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 400);

  // Low dusk sun from the right, slightly ahead: long shadows, warm rims.
  const sunDir = new THREE.Vector3().setFromSphericalCoords(
    1,
    THREE.MathUtils.degToRad(90 - 7),
    THREE.MathUtils.degToRad(62)
  );
  sunDir.z = -Math.abs(sunDir.z);

  const sky = buildSky(sunDir, 1);
  scene.add(sky.mesh);

  // Ambient light from the sky colours. (An environment map would be nicer,
  // but building one stalls integrated GPUs on Windows for several seconds.)
  scene.add(new THREE.HemisphereLight(0x8a90c0, 0x4a3c30, 1.45));

  scene.fog = new THREE.FogExp2(0x4a4458, 0.022);

  const sun = new THREE.DirectionalLight(0xffc896, 3.2);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(lowPower ? 1024 : 2048);
  const sc = sun.shadow.camera;
  sc.left = -26;
  sc.right = 26;
  sc.top = 26;
  sc.bottom = -26;
  sc.near = 1;
  sc.far = 120;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  scene.add(buildGround(lowPower));

  const time = { value: 0 };
  let disposed = false;
  let raf = 0;

  // Load the models, then place them.
  const loader = new GLTFLoader();
  const load = (name: string) => loader.loadAsync(`/models/${name}.glb`).then((g) => partsOf(g.scene));
  Promise.all([
    load("island_tree_02"),
    load("namaqualand_boulder_05"),
    load("moon_rock_01"),
    load("moon_rock_03"),
    load("pebble"),
  ])
    .then(([tree, boulder, rockA, rockB, pebble]) => {
      if (disposed) return;
      for (const p of tree) {
        const name = p.material.name;
        if (name === "leaves") addWind(p.material, time, 0.09);
        else if (name === "branches") addWind(p.material, time, 0.06);
      }
      for (const p of [...boulder, ...rockA, ...rockB]) {
        const m = p.material as THREE.MeshStandardMaterial;
        m.side = THREE.FrontSide;
      }
      const L = layout(lowPower);
      scene.add(instance(tree, L.trees, true));
      scene.add(instance(boulder, L.boulders, true));
      scene.add(instance(rockA, L.stonesA, true));
      scene.add(instance(rockB, L.stonesB, true));
      scene.add(instance(pebble, L.pebbles, false));
      renderer.compile(scene, camera);
      opts.onReady?.();
      requestFrame();
    })
    .catch(() => {
      /* models failed to load: keep the sky and ground */
      opts.onReady?.();
    });

  // Camera: walks along the path with scroll, looks around with the mouse.
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  let progress = scrollProgress();
  function scrollProgress() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  }
  const camPos = new THREE.Vector3();
  const target = new THREE.Vector3();

  const place = (dt: number) => {
    const goal = reducedMotion ? 0.12 : scrollProgress();
    progress += (goal - progress) * Math.min(1, dt * 4);
    look.x += (look.tx - look.x) * Math.min(1, dt * 2.5);
    look.y += (look.ty - look.y) * Math.min(1, dt * 2.5);
    const z = PATH_START - progress * PATH_LENGTH;
    const x = Math.sin(z * 0.06) * 0.8;
    const bob = reducedMotion ? 0 : Math.sin(time.value * 0.8) * 0.02;
    camPos.set(x, groundHeight(x, z) + 1.65 + bob, z);
    camera.position.copy(camPos);
    const yaw = look.x * 0.18 + Math.cos(z * 0.06) * 0.05;
    const pitch = -0.04 + look.y * 0.07;
    target.set(camPos.x + Math.sin(yaw) * 10, camPos.y + pitch * 10, camPos.z - Math.cos(yaw) * 10);
    camera.lookAt(target);
    sky.mesh.position.copy(camPos);
    sun.position.copy(camPos).addScaledVector(sunDir, 60);
    sun.target.position.set(camPos.x, camPos.y, camPos.z - 14);
  };

  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 700 ? 62 : 50;
    camera.updateProjectionMatrix();
    requestFrame();
  };

  let last = performance.now();
  const frame = (now: number) => {
    raf = 0;
    if (disposed) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!reducedMotion) {
      time.value += dt;
      sky.uniforms.uTime.value = time.value;
    }
    place(dt);
    renderer.render(scene, camera);
    if (!reducedMotion) raf = requestAnimationFrame(frame);
  };
  function requestFrame() {
    if (!raf && !disposed) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }

  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    look.tx = (e.clientX / window.innerWidth) * 2 - 1;
    look.ty = -((e.clientY / window.innerHeight) * 2 - 1);
  };
  const onVisibility = () => {
    if (!document.hidden) requestFrame();
  };

  window.addEventListener("resize", resize);
  if (!reducedMotion) window.addEventListener("pointermove", onPointer, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  resize();
  place(1);

  return {
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      sky.dispose();
      renderer.dispose();
    },
  };
}
