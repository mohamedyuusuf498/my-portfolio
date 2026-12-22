import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { Search } from "lucide-react";
import { usePrefersReducedMotion } from "@/lib/hooks";

/* ------------------------------------------------------------------ *
 * Code Lens: a magnifying glass that reveals the photo as living code.
 * Everything inside the lens is drawn on a canvas; the photo's
 * brightness drives each character's brightness, and a cut-out of the
 * subject (maskSrc) limits code to the body. Outside the body the lens
 * shows a faint grid.
 * ------------------------------------------------------------------ */

const LENS = 180; // outer size of the lens, px
const RING = 3; // metallic ring width, px
const INNER = LENS - RING * 2; // canvas size inside the ring
const R = INNER / 2;
const ZOOM = 1.4;

const CELL_W = 5; // code grid, in photo-frame px (before zoom)
const CELL_H = 7.5;
const LENS_FONT = 9; // px inside the lens (already zoomed)
const RIPPLE_FONT = 6.5; // px for the full-body ripple
const GRID = 14; // background grid spacing, frame px
const SAMPLE_W = 220; // resolution of the brightness / mask samples
const RIPPLE_MS = 1000;
const TOUCH_LIFT = 84; // lens sits above the finger on touch screens

// Head: ideas and algorithms. Chest: name and goals. Hands: build and git.
// Lines from my projects (CampusCare AI, Promotex) mixed with
// React, JavaScript, Java, PHP and SQL.
const HEAD = [
  "// idea: let AI route every report to the right team",
  "export function classifyIssue(text, cats) {",
  "const A = bag(a), B = bag(b);",
  "function similarity(a, b) { return overlap(A, B) / union(A, B); }",
  "const km = haversine(pickup, dropoff);",
  "mid = (lo + hi) >>> 1;",
  "if (seen.has(node)) continue;",
  "dp[i] = Math.max(dp[i - 1], dp[i - 2] + v[i]);",
  "int[] dist = dijkstra(graph, source);",
  "queue.offer(start); while (!queue.isEmpty()) {",
  "return quickSort(left).concat(pivot, quickSort(right));",
  "// what if the campus fixed itself?",
  "export function findDuplicates(reports, query) {",
];
const CHEST = [
  "const me = 'Mohamed Yusuf';",
  "me.role = 'Software Engineering Student';",
  "me.goals = ['AI Engineer', 'Entrepreneur'];",
  "me.location = 'Malaysia';",
  "while (alive) { learn(); build(); ship(); }",
  "<ProjectCard project={promotex} />",
  "const [dream, setDream] = useState('big');",
  "useEffect(() => { keepGoing(); }, []);",
  "public class MohamedYusuf extends Developer {",
  "System.out.println(\"Building the future\");",
  "export default me;",
];
const HANDS = [
  "npm run build",
  "git add .",
  "git commit -m \"ship it\"",
  "git push origin main",
  "git checkout -b feature/code-lens",
  "npx prisma migrate dev",
  "vercel --prod",
  "npm install",
  "mvn package",
  "php -S localhost:8000",
  "$stmt = $pdo->prepare($sql); $stmt->execute([$id]);",
  "echo json_encode($rows);",
  "SELECT * FROM reports WHERE status = 'OPEN';",
  "create table teams (id serial primary key, name text unique not null);",
  "INSERT INTO orders (customer_id, total) VALUES (?, ?);",
];
const POOLS = [HEAD, CHEST, HANDS].map((lines) => lines.join("  ·  ") + "  ·  ");
const SPACE = 32;

/* Colour ramp from the site's accents: violet → blue → sky → mist.
 * Alpha is baked in so each level is a single fillStyle. */
const LEVELS = 12;
const PALETTE = Array.from({ length: LEVELS }, (_, i) => {
  const t = i / (LEVELS - 1);
  const stops: [number, number, number][] = [
    [139, 92, 246], // violet
    [59, 130, 246], // blue
    [147, 197, 253], // sky
    [245, 245, 247], // mist
  ];
  const seg = Math.min(stops.length - 2, Math.floor(t * (stops.length - 1)));
  const k = t * (stops.length - 1) - seg;
  const [a, b] = [stops[seg], stops[seg + 1]];
  const c = a.map((v, j) => Math.round(v + (b[j] - v) * k));
  const alpha = 0.32 + 0.68 * t;
  return `rgba(${c[0]},${c[1]},${c[2]},${alpha.toFixed(3)})`;
});
const GLOW_FROM = LEVELS - 2;

interface Samples {
  w: number;
  h: number;
  imgW: number;
  imgH: number;
  tone: Float32Array; // 0..1 character brightness (photo brightness, lifted)
  mask: Float32Array; // 0..1 body coverage
  region: Uint8Array; // 0 head, 1 chest, 2 hands/arms
  ghost: HTMLCanvasElement; // the body only, dim and blue-tinted, drawn under the code
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function readPixels(img: HTMLImageElement, w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, w, h);
  return ctx.getImageData(0, 0, w, h).data;
}

function boxBlur(src: Float32Array, w: number, h: number, r: number) {
  const tmp = new Float32Array(w * h);
  const out = new Float32Array(w * h);
  const n = r * 2 + 1;
  for (let y = 0; y < h; y++) {
    let acc = 0;
    for (let x = -r; x <= r; x++) acc += src[y * w + Math.min(w - 1, Math.max(0, x))];
    for (let x = 0; x < w; x++) {
      tmp[y * w + x] = acc / n;
      acc += src[y * w + Math.min(w - 1, x + r + 1)] - src[y * w + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < w; x++) {
    let acc = 0;
    for (let y = -r; y <= r; y++) acc += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = acc / n;
      acc += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
    }
  }
  return out;
}

/** The photo cut to the body and tinted blue, so the face stays readable under the code. */
function buildGhost(photo: HTMLImageElement, maskImg: HTMLImageElement | null) {
  const w = 640;
  const h = Math.round((photo.naturalHeight / photo.naturalWidth) * w);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.filter = "grayscale(1) contrast(1.35) brightness(1.5)";
  ctx.drawImage(photo, 0, 0, w, h);
  ctx.filter = "none";
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = "rgb(96,140,255)";
  ctx.fillRect(0, 0, w, h);
  if (maskImg) {
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(maskImg, 0, 0, w, h);
  }
  return c;
}

async function buildSamples(src: string, maskSrc?: string): Promise<Samples> {
  const [photo, maskImg] = await Promise.all([
    loadImage(src),
    maskSrc ? loadImage(maskSrc).catch(() => null) : Promise.resolve(null),
  ]);
  const w = SAMPLE_W;
  const h = Math.round((photo.naturalHeight / photo.naturalWidth) * w);
  const px = readPixels(photo, w, h);
  const mpx = maskImg ? readPixels(maskImg, w, h) : null;

  // Luminance, then a blurred copy, so local detail (glasses, eyes, mouth,
  // folds) can be boosted: the face is evenly lit, so its features only show
  // up as local contrast.
  const lum = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    lum[i] = (0.2126 * px[p] + 0.7152 * px[p + 1] + 0.0722 * px[p + 2]) / 255;
  }
  const blur = boxBlur(boxBlur(lum, w, h, 6), w, h, 6);

  const tone = new Float32Array(w * h);
  const mask = new Float32Array(w * h);
  const region = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const p = i * 4;
      const detailed = lum[i] + (lum[i] - blur[i]) * 2.4;
      // The photo is low-key: lift shadows so dark clothes still read as code,
      // while the face and glasses stay the brightest parts.
      const b = Math.min(1, Math.max(0, (detailed - 0.03) / 0.45));
      tone[i] = 0.12 + 0.88 * Math.pow(b, 0.8);
      mask[i] = mpx ? mpx[p + 3] / 255 : 1;
      const u = x / w;
      region[i] = v < 0.43 ? 0 : v < 0.8 && u > 0.25 && u < 0.78 ? 1 : 2;
    }
  }
  return {
    w,
    h,
    imgW: photo.naturalWidth,
    imgH: photo.naturalHeight,
    tone,
    mask,
    region,
    ghost: buildGhost(photo, maskImg),
  };
}

const hash = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

interface CodeLensProps {
  src: string;
  maskSrc?: string;
  /** Rounding of the photo frame, so the click ripple is clipped to it. */
  rippleClassName?: string;
  hint?: string;
  children: ReactNode;
}

export default function CodeLens({
  src,
  maskSrc,
  rippleClassName = "",
  hint = "Move the lens to see what I'm made of",
  children,
}: CodeLensProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const posRef = useRef<HTMLDivElement>(null);
  const visRef = useRef<HTMLDivElement>(null);
  const lensCanvasRef = useRef<HTMLCanvasElement>(null);
  const rippleCanvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const wrap = wrapRef.current;
    const pos = posRef.current;
    const vis = visRef.current;
    const lensCanvas = lensCanvasRef.current;
    const rippleCanvas = rippleCanvasRef.current;
    if (!wrap || !pos || !vis || !lensCanvas || !rippleCanvas) return;
    const lctx = lensCanvas.getContext("2d");
    const rctx = rippleCanvas.getContext("2d");
    if (!lctx || !rctx) return;

    const reduced = reducedMotion;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    lensCanvas.width = INNER * dpr;
    lensCanvas.height = INNER * dpr;

    let samples: Samples | null = null;
    let disposed = false;

    // Frame size (untransformed layout px) and the column streams.
    let fw = wrap.offsetWidth;
    let fh = wrap.offsetHeight;
    let cols = 0;
    let offsets = new Float32Array(0);
    let starts = new Uint32Array(0);
    let speeds = new Float32Array(0);
    const setupColumns = () => {
      const n = Math.ceil(fw / CELL_W) + 2;
      if (n === cols) return;
      cols = n;
      offsets = new Float32Array(n);
      starts = new Uint32Array(n);
      speeds = new Float32Array(n);
      for (let c = 0; c < n; c++) {
        starts[c] = Math.floor(hash(c + 1) * 10000);
        speeds[c] = 1.6 + hash(c + 51) * 2.2; // rows per second: a slow drift
      }
    };
    const sizeRipple = () => {
      fw = wrap.offsetWidth;
      fh = wrap.offsetHeight;
      rippleCanvas.width = Math.round(fw * dpr);
      rippleCanvas.height = Math.round(fh * dpr);
      setupColumns();
    };
    sizeRipple();

    // Pointer and lens state.
    let active = false;
    let mode: "mouse" | "touch" = "mouse";
    let clientX = 0;
    let clientY = 0;
    let lx = 0; // lens centre in frame px (sprung)
    let ly = 0;
    let vx = 0;
    let vy = 0;
    let snap = true;
    let ripple: { t0: number; x: number; y: number } | null = null;
    let onScreen = true;
    let raf = 0;
    let last = 0;

    const toLocal = (cx: number, cy: number) => {
      const rect = wrap.getBoundingClientRect();
      const sx = rect.width / (fw || 1);
      const sy = rect.height / (fh || 1);
      return { x: (cx - rect.left) / sx, y: (cy - rect.top) / sy };
    };

    // Photo → frame mapping for object-cover.
    const cover = () => {
      const s = samples!;
      const scale = Math.max(fw / s.imgW, fh / s.imgH);
      const dw = s.imgW * scale;
      const dh = s.imgH * scale;
      return { dw, dh, ox: (fw - dw) / 2, oy: (fh - dh) / 2 };
    };

    const buckets: { x: number[]; y: number[]; ch: string[] }[] = PALETTE.map(() => ({
      x: [],
      y: [],
      ch: [],
    }));
    const clearBuckets = () => {
      for (const b of buckets) {
        b.x.length = 0;
        b.y.length = 0;
        b.ch.length = 0;
      }
    };
    const flushBuckets = (ctx: CanvasRenderingContext2D, glow: boolean) => {
      for (let l = 0; l < LEVELS; l++) {
        const b = buckets[l];
        if (!b.x.length) continue;
        ctx.fillStyle = PALETTE[l];
        if (glow && l >= GLOW_FROM) {
          ctx.shadowColor = "rgba(96,165,250,0.9)";
          ctx.shadowBlur = 8;
        } else {
          ctx.shadowBlur = 0;
        }
        for (let i = 0; i < b.x.length; i++) ctx.fillText(b.ch[i], b.x[i], b.y[i]);
      }
      ctx.shadowBlur = 0;
    };

    const charAt = (region: number, col: number, row: number, jitter = 0) => {
      const pool = POOLS[region];
      const len = pool.length;
      let i = (starts[col] + row - Math.floor(offsets[col]) + jitter) % len;
      if (i < 0) i += len;
      return pool[i];
    };

    const rippleAt = (now: number, fx: number, fy: number) => {
      if (!ripple) return 0;
      const p = (now - ripple.t0) / RIPPLE_MS;
      const radius = p * Math.hypot(fw, fh) * 1.05;
      const d = Math.hypot(fx - ripple.x, fy - ripple.y) - radius;
      return Math.exp(-(d * d) / (2 * 26 * 26)) * (1 - p * 0.6);
    };

    const drawLens = (now: number) => {
      const ctx = lctx;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#07070c";
      ctx.fillRect(0, 0, INNER, INNER);

      const halfView = R / ZOOM;
      // Faint background grid, anchored to the photo so it moves under the lens.
      ctx.strokeStyle = "rgba(148,163,184,0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let gx = Math.floor((lx - halfView) / GRID) * GRID; gx <= lx + halfView; gx += GRID) {
        const x = Math.round((gx - lx) * ZOOM + R) + 0.5;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, INNER);
      }
      for (let gy = Math.floor((ly - halfView) / GRID) * GRID; gy <= ly + halfView; gy += GRID) {
        const y = Math.round((gy - ly) * ZOOM + R) + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(INNER, y);
      }
      ctx.stroke();

      if (!samples) return;
      const s = samples;
      const { dw, dh, ox, oy } = cover();

      // Faint photo of the body under the code.
      ctx.globalAlpha = 0.36;
      ctx.drawImage(
        s.ghost,
        R - (lx - ox) * ZOOM,
        R - (ly - oy) * ZOOM,
        dw * ZOOM,
        dh * ZOOM
      );
      ctx.globalAlpha = 1;

      // Soft glow under the code at the centre of the lens.
      const g = ctx.createRadialGradient(R, R, 0, R, R, R * 0.75);
      g.addColorStop(0, "rgba(59,130,246,0.16)");
      g.addColorStop(1, "rgba(59,130,246,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, INNER, INNER);

      clearBuckets();
      const c0 = Math.max(0, Math.floor((lx - halfView) / CELL_W));
      const c1 = Math.min(cols - 1, Math.ceil((lx + halfView) / CELL_W));
      const r0 = Math.max(0, Math.floor((ly - halfView) / CELL_H));
      const r1 = Math.ceil((ly + halfView) / CELL_H);
      const reach = (R + 4) * (R + 4);
      const sigma2 = 2 * 46 * 46;

      for (let c = c0; c <= c1; c++) {
        const fx = (c + 0.5) * CELL_W;
        const px = (fx - lx) * ZOOM + R;
        const su = Math.floor(((fx - ox) / dw) * s.w);
        if (su < 0 || su >= s.w) continue;
        for (let r = r0; r <= r1; r++) {
          const fy = (r + 0.5) * CELL_H;
          const py = (fy - ly) * ZOOM + R;
          const dx = px - R;
          const dy = py - R;
          const d2 = dx * dx + dy * dy;
          if (d2 > reach) continue;
          const sv = Math.floor(((fy - oy) / dh) * s.h);
          if (sv < 0 || sv >= s.h) continue;
          const i = sv * s.w + su;
          const m = s.mask[i];
          if (m < 0.06) continue;
          const ch = charAt(s.region[i], c, r);
          if (ch.charCodeAt(0) === SPACE) continue;
          const near = Math.exp(-d2 / sigma2);
          const rp = rippleAt(now, fx, fy);
          const v = Math.min(1, s.tone[i] * m * (0.8 + 0.4 * near) + near * 0.08 + rp * 0.9);
          const level = Math.min(LEVELS - 1, Math.floor(v * LEVELS));
          const b = buckets[level];
          b.x.push(px);
          b.y.push(py);
          b.ch.push(ch);
        }
      }
      ctx.font = `500 ${LENS_FONT}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      flushBuckets(ctx, !reduced);
    };

    const drawRipple = (now: number) => {
      const ctx = rctx;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, fw, fh);
      if (!ripple || !samples) return;
      const s = samples;
      const { dw, dh, ox, oy } = cover();
      clearBuckets();
      const rows = Math.ceil(fh / CELL_H);
      const scramble = Math.floor(now / 60);
      for (let c = 0; c < cols; c++) {
        const fx = (c + 0.5) * CELL_W;
        const su = Math.floor(((fx - ox) / dw) * s.w);
        if (su < 0 || su >= s.w) continue;
        for (let r = 0; r < rows; r++) {
          const fy = (r + 0.5) * CELL_H;
          const rp = rippleAt(now, fx, fy);
          if (rp < 0.05) continue;
          const sv = Math.floor(((fy - oy) / dh) * s.h);
          if (sv < 0 || sv >= s.h) continue;
          const i = sv * s.w + su;
          const m = s.mask[i];
          if (m < 0.1) continue;
          const ch = charAt(s.region[i], c, r, scramble);
          if (ch.charCodeAt(0) === SPACE) continue;
          const v = Math.min(1, rp * m * (0.8 + 0.6 * s.tone[i]));
          const level = Math.min(LEVELS - 1, Math.floor(v * LEVELS));
          const b = buckets[level];
          b.x.push(fx);
          b.y.push(fy);
          b.ch.push(ch);
        }
      }
      ctx.font = `500 ${RIPPLE_FONT}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      flushBuckets(ctx, false);
    };

    const placeLens = () => {
      pos.style.transform = `translate3d(${lx - LENS / 2}px, ${ly - LENS / 2}px, 0)`;
    };

    const tick = (now: number) => {
      raf = 0;
      if (disposed) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (active) {
        const t = toLocal(clientX, clientY);
        const tx = t.x;
        const ty = t.y - (mode === "touch" ? TOUCH_LIFT : 0);
        // Mouse left the frame without a pointerleave (e.g. page scrolled under it).
        if (mode === "mouse" && (t.x < 0 || t.y < 0 || t.x > fw || t.y > fh)) {
          setActive(false);
        } else if (snap || reduced) {
          lx = tx;
          ly = ty;
          vx = vy = 0;
          snap = false;
        } else {
          // Critically damped-ish spring: a slight, smooth lag behind the pointer.
          const k = 190;
          const damp = 2 * Math.sqrt(k) * 0.92;
          vx += (k * (tx - lx) - damp * vx) * dt;
          vy += (k * (ty - ly) - damp * vy) * dt;
          lx += vx * dt;
          ly += vy * dt;
        }
        placeLens();
      }

      if (ripple && now - ripple.t0 > RIPPLE_MS) {
        ripple = null;
        rctx.setTransform(1, 0, 0, 1, 0, 0);
        rctx.clearRect(0, 0, rippleCanvas.width, rippleCanvas.height);
      }

      if (!reduced) {
        const boost = ripple ? 2.5 * (1 - (now - ripple.t0) / RIPPLE_MS) : 0;
        for (let c = 0; c < cols; c++) {
          let near = 0;
          if (active) {
            const dx = ((c + 0.5) * CELL_W - lx) * ZOOM;
            near = Math.exp(-(dx * dx) / (2 * 45 * 45));
          }
          offsets[c] += dt * speeds[c] * (1 + 3.5 * near + boost);
        }
      }

      if (active) drawLens(now);
      if (ripple) drawRipple(now);

      if (!reduced && onScreen && (active || ripple)) raf = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (raf || disposed || !onScreen) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const setActive = (on: boolean) => {
      if (on === active) return;
      active = on;
      vis.dataset.active = on ? "true" : "false";
      wrap.style.cursor = on ? "none" : "";
      document.documentElement.classList.toggle("code-lens-active", on);
      if (on) {
        snap = true;
        kick();
      }
    };

    const point = (cx: number, cy: number, m: "mouse" | "touch") => {
      clientX = cx;
      clientY = cy;
      mode = m;
      if (!active) setActive(true);
      kick();
    };

    // Mouse / pen
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      point(e.clientX, e.clientY, "mouse");
    };
    const onPointerLeave = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      setActive(false);
    };
    // Touch: passive listeners, so dragging never blocks the page from scrolling.
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) point(t.clientX, t.clientY, "touch");
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length === 0) setActive(false);
    };
    const onClick = (e: MouseEvent) => {
      if (reduced) return;
      const p = toLocal(e.clientX, e.clientY);
      ripple = { t0: performance.now(), x: p.x, y: p.y };
      kick();
    };

    wrap.addEventListener("pointerenter", onPointerMove);
    wrap.addEventListener("pointermove", onPointerMove);
    wrap.addEventListener("pointerleave", onPointerLeave);
    wrap.addEventListener("touchstart", onTouch, { passive: true });
    wrap.addEventListener("touchmove", onTouch, { passive: true });
    wrap.addEventListener("touchend", onTouchEnd, { passive: true });
    wrap.addEventListener("touchcancel", onTouchEnd, { passive: true });
    wrap.addEventListener("click", onClick);

    const ro = new ResizeObserver(() => {
      sizeRipple();
      if (reduced && active) kick();
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (!onScreen) {
        cancelAnimationFrame(raf);
        raf = 0;
        setActive(false);
      }
    });
    io.observe(wrap);

    buildSamples(src, maskSrc)
      .then((s) => {
        if (disposed) return;
        samples = s;
        kick();
      })
      .catch(() => {
        /* photo failed to load: the lens just shows the grid */
      });
    document.fonts?.load(`500 ${LENS_FONT}px "JetBrains Mono"`).then(() => kick());

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      wrap.removeEventListener("pointerenter", onPointerMove);
      wrap.removeEventListener("pointermove", onPointerMove);
      wrap.removeEventListener("pointerleave", onPointerLeave);
      wrap.removeEventListener("touchstart", onTouch);
      wrap.removeEventListener("touchmove", onTouch);
      wrap.removeEventListener("touchend", onTouchEnd);
      wrap.removeEventListener("touchcancel", onTouchEnd);
      wrap.removeEventListener("click", onClick);
      document.documentElement.classList.remove("code-lens-active");
      wrap.style.cursor = "";
    };
  }, [src, maskSrc, reducedMotion]);

  return (
    <div ref={wrapRef} className="relative">
      {children}

      <canvas
        ref={rippleCanvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full ${rippleClassName}`}
      />

      <div
        ref={posRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-20"
        style={{ width: LENS, height: LENS, transform: "translate3d(-9999px, -9999px, 0)" }}
      >
        <div ref={visRef} data-active="false" className="code-lens relative h-full w-full">
          {/* Handle */}
          <div
            className="absolute left-1/2 top-1/2 h-[13px] w-[70px] rounded-full"
            style={{
              marginTop: -6.5,
              transformOrigin: "0 50%",
              transform: `rotate(45deg) translateX(${LENS / 2 + 2}px)`,
              background: "linear-gradient(180deg, #e5e7eb 0%, #9ca3af 35%, #4b5563 70%, #1f2937 100%)",
              boxShadow: "0 6px 14px -4px rgba(0,0,0,0.8)",
            }}
          >
            <div
              className="absolute left-0 top-1/2 h-[17px] w-[12px] -translate-y-1/2 rounded-[4px]"
              style={{ background: "linear-gradient(180deg, #f5f5f7, #8a92a3 50%, #3a3f4b)" }}
            />
          </div>

          {/* Ring + glass */}
          <div
            className="relative h-full w-full rounded-full"
            style={{
              padding: RING,
              background:
                "conic-gradient(from 210deg, #f5f5f7, #8a92a3, #3a3f4b, #c9ced8, #5b6170, #e5e7eb, #f5f5f7)",
              boxShadow:
                "0 0 0 1px rgba(255,255,255,0.08), 0 0 36px -4px color-mix(in srgb, var(--color-blue) 60%, transparent), 0 20px 44px -14px rgba(0,0,0,0.85)",
            }}
          >
            <canvas
              ref={lensCanvasRef}
              className="block rounded-full"
              style={{ width: INNER, height: INNER }}
            />
            <div
              className="pointer-events-none absolute rounded-full"
              style={{
                inset: RING,
                background:
                  "radial-gradient(120% 90% at 28% 16%, rgba(255,255,255,0.2), rgba(255,255,255,0.04) 36%, transparent 54%)",
                boxShadow: "inset 0 0 18px rgba(0,0,0,0.75), inset 0 0 2px rgba(255,255,255,0.35)",
              }}
            />
          </div>
        </div>
      </div>

      <p className="pointer-events-none absolute inset-x-0 -bottom-10 flex items-center justify-center gap-2 font-mono text-[11px] text-mist-faint">
        <Search size={12} className="text-blue" aria-hidden="true" />
        {hint}
      </p>
    </div>
  );
}
