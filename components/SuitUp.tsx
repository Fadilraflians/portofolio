// Piece-by-piece armour animation. The parts are solid (see armorPlates.ts): they tumble in on their rockets, swing
// open, and close around him. Everything visible is a function of one timeline position (`time`), so suiting up and
// taking the armour off are the same animation in two directions.
// While the figure rests, ArmorReveal (underneath) draws it and plays the nanotech reveal under the pointer.
import { useEffect, useRef, useState } from 'react';
import ArmorReveal from './ArmorReveal';
import { createArmorPlates, MAX_FLYING, type ArmorPlates } from './armorPlates';

// Both images share this coordinate space (see public/*-hero.webp).
const W = 944;
const H = 1340;
// Room around the figure for incoming pieces and exhaust, in image units.
const PAD = { x: 640, top: 420, bottom: 520 };
const CW = W + PAD.x * 2;
const CH = H + PAD.top + PAD.bottom;

const FLIGHT = 1.35; // seconds a piece is in the air
const APPROACH = 0.8; // share of the flight spent flying in; then it hovers ...
const SNAP = 0.9; // ... and slams home
const HOVER = 62; // how far off the body a piece hovers before it locks
const COOL = 0.9; // seconds the glowing seams take to cool after locking
const MAX_PARTICLES = 700;
const UNDO_SPEED = 1.6; // taking the armour off runs a little faster

interface PieceDef {
  at: number; // take-off time, seconds
  from: [number, number]; // where the piece appears, far away from the body
  spin: number; // roll at take-off (rad)
  bend: number; // how far, and to which side, the flight path curves
  part: number; // its number in public/ironman-plates.webp
}

const PIECES: PieceDef[] = [
  // gloves
  { at: 0, from: [-430, 820], spin: -2.2, bend: 0.4, part: 9 },
  { at: 0.16, from: [1380, 900], spin: 2.2, bend: -0.4, part: 10 },
  // boots
  { at: 0.48, from: [-300, 1560], spin: -1.8, bend: -0.35, part: 0 },
  { at: 0.63, from: [1120, 1640], spin: 1.9, bend: 0.35, part: 1 },
  // forearms
  { at: 0.92, from: [-440, 60], spin: -1.7, bend: 0.35, part: 11 },
  { at: 1.06, from: [1400, 120], spin: 1.7, bend: -0.35, part: 12 },
  // calves
  { at: 1.32, from: [-420, 1250], spin: -1.5, bend: -0.4, part: 2 },
  { at: 1.46, from: [1380, 1420], spin: 1.4, bend: 0.4, part: 3 },
  // knees and upper shins
  { at: 1.72, from: [-400, 760], spin: -1.4, bend: 0.45, part: 4 },
  { at: 1.85, from: [1360, 1000], spin: 1.5, bend: -0.45, part: 5 },
  // thighs
  { at: 2.11, from: [-440, 420], spin: -1.2, bend: -0.4, part: 6 },
  { at: 2.24, from: [1400, 520], spin: 1.2, bend: 0.4, part: 7 },
  // upper arms
  { at: 2.51, from: [-380, -160], spin: -1.5, bend: 0.3, part: 13 },
  { at: 2.64, from: [1340, -160], spin: 1.5, bend: -0.3, part: 14 },
  // abdomen and hips
  { at: 3.08, from: [-430, 640], spin: -1, bend: 0.35, part: 17 },
  // chest, then the collar
  { at: 3.48, from: [-440, 200], spin: -0.9, bend: -0.3, part: 20 },
  { at: 3.78, from: [1380, 420], spin: 0.5, bend: 0.12, part: 19 },
  // shoulders
  { at: 4.05, from: [-360, -240], spin: -1.3, bend: 0.35, part: 15 },
  { at: 4.17, from: [1330, -220], spin: 1.3, bend: -0.35, part: 16 },
  // the helmet closes around the head
  { at: 4.55, from: [840, -380], spin: 0.5, bend: -0.3, part: 22 },
];
const END = Math.max(...PIECES.map(p => p.at)) + FLIGHT + COOL;
/** Moment the thrusters light. */
const IGNITE = END - COOL;

// nozzle position and exhaust direction, matching the pose
const JETS = [
  { x: 144, y: 537, dx: -0.06, dy: 1, size: 0.8, hand: true },
  { x: 816, y: 624, dx: 0.06, dy: 1, size: 0.8, hand: true },
  { x: 356, y: 1000, dx: -0.16, dy: 1, size: 0.78, hand: false },
  { x: 346, y: 1280, dx: -0.16, dy: 1, size: 0.8, hand: false },
];
// lamps in the armour picture, kept dark until the suit powers up
const REACTOR = {
  seen: PIECES.find(p => p.part === 20)!.at + FLIGHT, // the chest is on
  at: PIECES.find(p => p.part === 19)!.at + FLIGHT, // the collar locks
  x: 531, y: 325, poly: [497, 308, 505, 302, 556, 308, 566, 322, 549, 350, 513, 346],
};
/** Large parts turn less, so they stay readable: abdomen, chest, collar, helmet. */
const CALM: Record<number, number> = { 17: 0.35, 20: 0.35, 19: 0.3, 22: 0.45 };
const EYES = [
  { x: 504, y: 131, poly: [489, 124, 494, 123, 519, 131, 517, 137, 491, 132] },
  { x: 562, y: 133, poly: [579, 126, 576, 139, 549, 139, 547, 134] },
];
/** Length of the white-hot core at the nozzle, image units. */
const CORE = 190;

interface Particle {
  x: number; y: number; vx: number; vy: number;
  age: number; life: number; size: number;
  kind: 'flame' | 'fire' | 'spark' | 'smoke';
}
interface Sprite {
  x: number; y: number; w: number; h: number;
  /** Centre and half extents of the metal that is actually visible. */
  cx: number; cy: number; rx: number; ry: number;
  cold: HTMLCanvasElement;
  hot: HTMLCanvasElement; // seams still glowing
  shadow: HTMLCanvasElement; // what it throws on the body just before it lands
  mask: HTMLCanvasElement; // area of the photo this piece replaces
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => { const t = clamp01(v); return t * t * (3 - 2 * t); };

const makeCanvas = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
};

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

const glow = (stops: [number, string][]) => {
  const c = makeCanvas(64, 64);
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  stops.forEach(([o, color]) => grad.addColorStop(o, color));
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return c;
};

/** Teardrop of white-hot exhaust: bright at the nozzle (top), fading to blue. */
const buildCore = () => {
  const w = 64, h = 160;
  const c = makeCanvas(w, h);
  const g = c.getContext('2d')!;
  const img = g.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    const half = 0.42 * Math.sqrt(smooth(v / 0.1)) * (1 - v * 0.72);
    for (let x = 0; x < w; x++) {
      const u = Math.abs((x + 0.5) / w - 0.5) / Math.max(0.02, half);
      const a = Math.exp(-u * u * 3.2) * Math.pow(1 - v, 1.1) * smooth(v / 0.05) * (1 - smooth((Math.abs((x + 0.5) / w - 0.5) - 0.36) / 0.14));
      const hot = Math.exp(-u * u * 7) * (1 - v);
      const k = (y * w + x) * 4;
      img.data[k] = 70 + 185 * hot;
      img.data[k + 1] = 150 + 105 * hot;
      img.data[k + 2] = 255;
      img.data[k + 3] = 255 * a;
    }
  }
  g.putImageData(img, 0, 0);
  return c;
};

/** Turbulent tongue of fire: white-yellow at the nozzle (top), orange, then red wisps. */
const buildFlame = (noise: Float32Array, seed: number) => {
  const w = 72, h = 200;
  const c = makeCanvas(w, h);
  const g = c.getContext('2d')!;
  const img = g.createImageData(w, h);
  const n = (x: number, y: number) => noise[((y & 255) << 8) | (x & 255)];
  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    const sway = (n(seed * 61, y * 0.6 + seed * 37) - 0.5) * 0.5 * v;
    const half = 0.4 * Math.sqrt(smooth(v / 0.12)) * (1 - v * 0.55);
    for (let x = 0; x < w; x++) {
      const px = (x + 0.5) / w - 0.5;
      const u = (px - sway) / Math.max(0.02, half);
      const body = Math.exp(-u * u * 2.2) * Math.pow(1 - v, 0.75) * smooth(v / 0.04);
      const eaten = n(x * 1.3 + seed * 53, y - seed * 71) * 0.6 + n(x * 3 + seed * 17, y * 2 - seed * 29) * 0.4;
      const a = smooth((body - eaten * v * 0.75) / 0.5) * (1 - smooth((Math.abs(px) - 0.36) / 0.14));
      const t = clamp01(a * (1.15 - v) * 1.15);
      const k = (y * w + x) * 4;
      img.data[k] = 255;
      img.data[k + 1] = 60 + 185 * Math.pow(t, 0.9);
      img.data[k + 2] = 8 + 200 * t * t * t;
      img.data[k + 3] = 255 * a;
    }
  }
  g.putImageData(img, 0, 0);
  return c;
};

/** Seamless smooth noise, 0..1, size 256 x 256. */
const buildNoise = () => {
  const N = 256;
  const out = new Float32Array(N * N);
  [[8, 0.5], [16, 0.3], [32, 0.2]].forEach(([freq, amp]) => {
    const grid = Float32Array.from({ length: freq * freq }, () => Math.random());
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const gx = (x / N) * freq, gy = (y / N) * freq;
        const ix = gx | 0, iy = gy | 0;
        const tx = smooth(gx - ix), ty = smooth(gy - iy);
        const jx = (ix + 1) % freq, jy = (iy + 1) % freq;
        const top = grid[iy * freq + ix] * (1 - tx) + grid[iy * freq + jx] * tx;
        const low = grid[jy * freq + ix] * (1 - tx) + grid[jy * freq + jx] * tx;
        out[y * N + x] += amp * (top * (1 - ty) + low * ty);
      }
    }
  });
  return out;
};

interface PartMap {
  /** Part number of every pixel of the picture. */
  part: Uint8Array;
  /** The same, 255 where the armour does not reach. */
  metal: Uint8Array;
  height: Uint8Array;
  /** Any figure at all: 1. */
  solid: Uint8Array;
  /** Distance to the nearest joint between two parts, 0 .. 30. */
  joint: Uint8Array;
}

const readMap = (plates: HTMLImageElement, photo: HTMLImageElement, armor: HTMLImageElement): PartMap => {
  const read = (img: HTMLImageElement) => {
    const g = makeCanvas(W, H).getContext('2d', { willReadFrequently: true })!;
    g.drawImage(img, 0, 0, W, H);
    return g.getImageData(0, 0, W, H).data;
  };
  const map = read(plates), a = read(armor), b = read(photo);
  const N = W * H;
  const part = new Uint8Array(N), metal = new Uint8Array(N), height = new Uint8Array(N), solid = new Uint8Array(N), joint = new Uint8Array(N).fill(30);
  for (let i = 0; i < N; i++) {
    part[i] = map[i * 4] >> 3;
    height[i] = map[i * 4 + 1];
    metal[i] = a[i * 4 + 3] > 110 ? part[i] : 255;
    solid[i] = a[i * 4 + 3] > 4 || b[i * 4 + 3] > 4 ? 1 : 0;
  }
  const meets = (i: number, k: number) => metal[i] !== metal[k] && metal[i] !== 255 && metal[k] !== 255;
  for (let i = W; i < N - W; i++) if (meets(i, i + 1) || meets(i, i + W) || meets(i, i - 1) || meets(i, i - W)) joint[i] = 0;
  for (let i = W + 1; i < N; i++) joint[i] = Math.min(joint[i], joint[i - 1] + 1, joint[i - W] + 1);
  for (let i = N - W - 2; i > 0; i--) joint[i] = Math.min(joint[i], joint[i + 1] + 1, joint[i + W] + 1);
  return { part, metal, height, solid, joint };
};

const buildSprite = (id: number, map: PartMap, armor: HTMLImageElement): Sprite => {
  let x0 = W, y0 = H, x1 = 0, y1 = 0; // everything this part covers, photo included
  let ax0 = W, ay0 = H, ax1 = 0, ay1 = 0; // only the metal
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (map.part[i] !== id || !map.solid[i]) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      y1 = y;
      if (map.metal[i] !== id) continue;
      if (x < ax0) ax0 = x;
      if (x > ax1) ax1 = x;
      if (y < ay0) ay0 = y;
      ay1 = y;
    }
  }
  x0 -= 3; y0 -= 3; x1 += 4; y1 += 4;
  const w = x1 - x0, h = y1 - y0;
  const area = new ImageData(w, h), seams = new ImageData(w, h);
  for (let y = 3; y < h - 3; y++) {
    for (let x = 3; x < w - 3; x++) {
      const i = (y + y0) * W + x + x0, k = (y * w + x) * 4;
      if (map.part[i] !== id || !map.solid[i]) continue;
      area.data[k + 3] = 255;
      // the joint glows where the part has just been locked on
      const d = map.joint[i];
      if (d >= 16) continue;
      const core = clamp01(1 - d / 2.6), near = Math.pow(1 - d / 16, 2.4);
      seams.data[k] = 255;
      seams.data[k + 1] = 120 + 115 * core;
      seams.data[k + 2] = 40 + 150 * core;
      seams.data[k + 3] = 255 * Math.max(core * 0.95, near * 0.42);
    }
  }
  const plain = makeCanvas(w, h);
  plain.getContext('2d')!.putImageData(area, 0, 0);
  // slightly larger than the part: hides the hairline between neighbours
  const mask = makeCanvas(w, h);
  const m = mask.getContext('2d')!;
  for (let a = 0; a < 8; a++) m.drawImage(plain, Math.cos(a * Math.PI / 4) * 1.6, Math.sin(a * Math.PI / 4) * 1.6);
  m.drawImage(plain, 0, 0);

  const cold = makeCanvas(w, h);
  const c = cold.getContext('2d')!;
  c.drawImage(mask, 0, 0);
  c.globalCompositeOperation = 'source-in';
  c.drawImage(armor, -x0, -y0, W, H);

  const hot = makeCanvas(w, h);
  const g = hot.getContext('2d')!;
  g.putImageData(seams, 0, 0);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(cold, 0, 0);

  // a small copy blown up again is a soft shadow
  const shadow = makeCanvas(w / 16 + 4, h / 16 + 4);
  const d = shadow.getContext('2d')!;
  d.drawImage(cold, 2, 2, w / 16, h / 16);
  d.globalCompositeOperation = 'source-in';
  d.fillStyle = '#020605';
  d.fillRect(0, 0, w, h);

  return {
    x: x0, y: y0, w, h, cold, hot, shadow, mask,
    cx: (ax0 + ax1) / 2, cy: (ay0 + ay1) / 2, rx: Math.max(8, (ax1 - ax0) / 2), ry: Math.max(8, (ay1 - ay0) / 2),
  };
};

/** The armour with its lamps switched off, for the parts in the air. */
const unlit = (armor: HTMLImageElement) => {
  const c = makeCanvas(W, H);
  const g = c.getContext('2d')!;
  g.drawImage(armor, 0, 0, W, H);
  [REACTOR.poly, ...EYES.map(e => e.poly)].forEach((poly) => {
    g.beginPath();
    for (let i = 0; i < poly.length; i += 2) g.lineTo(poly[i], poly[i + 1]);
    g.closePath();
    g.fillStyle = 'rgba(12,14,20,0.94)';
    g.fill();
  });
  return c;
};

interface SuitUpProps {
  src: string;
  armorSrc: string;
  /** Part numbers and relief of the armour picture. */
  platesSrc?: string;
  /** true: put the armour on, false: take it off. */
  suited: boolean;
  /** Fires once, when the figure is first well inside the viewport. */
  onFirstView?: () => void;
}

const SuitUp = ({ src, armorSrc, platesSrc = '/ironman-plates.webp', suited, onFirstView }: SuitUpProps) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const suitedRef = useRef(suited);
  const wakeRef = useRef<() => void>(() => {});
  const firstViewRef = useRef(onFirstView);
  firstViewRef.current = onFirstView;
  const touchRef = useRef<HTMLDivElement>(null);
  // what the touch layer has on screen (null until it has drawn)
  const shownRef = useRef<{ armored: boolean | null; touching: boolean }>({ armored: null, touching: false });
  // where the transformation rests, as told to the touch layer
  const [rest, setRest] = useState({ armored: suited, moving: false });

  const onDrawn = (armored: boolean, touching: boolean) => {
    const shown = shownRef.current;
    if (shown.armored === armored && shown.touching === touching) return;
    shownRef.current = { armored, touching };
    wakeRef.current();
  };

  useEffect(() => {
    suitedRef.current = suited;
    wakeRef.current();
  }, [suited]);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!host || !canvas || !ctx) return;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const layer = makeCanvas(1, 1); // the photo with the already-armoured regions cut away
    const lctx = layer.getContext('2d')!;
    const body = makeCanvas(1, 1); // photo plus every locked piece; only redrawn when one locks
    const bctx = body.getContext('2d')!;
    let bodyKey = '';
    const blue = glow([[0, 'rgba(225,245,255,1)'], [0.25, 'rgba(90,175,255,0.75)'], [1, 'rgba(30,90,255,0)']]);
    const fire = glow([[0, 'rgba(255,205,105,0.9)'], [0.35, 'rgba(255,130,25,0.5)'], [1, 'rgba(200,40,0,0)']]);

    const ember = glow([[0, 'rgba(255,170,70,0.85)'], [0.4, 'rgba(255,115,25,0.5)'], [0.75, 'rgba(210,60,5,0.14)'], [1, 'rgba(160,30,0,0)']]);
    const core = buildCore();
    const smoke = glow([[0, 'rgba(176,170,178,0.55)'], [0.5, 'rgba(128,124,140,0.24)'], [1, 'rgba(90,90,110,0)']]);
    const noise = buildNoise();
    const flames = [1, 2, 3, 4, 5, 6].map(seed => buildFlame(noise, seed));

    let photo: HTMLImageElement | null = null;
    let armor: HTMLImageElement | null = null;
    let sprites: Sprite[] = [];
    let particles: Particle[] = [];
    let plates: ArmorPlates | null = null;
    const slots = new Map<number, number>(); // piece -> tile it was drawn in this frame
    let told = { armored: suitedRef.current, moving: false };
    let time = suitedRef.current ? END : 0;
    let scale = 1;
    let visible = false;
    let raf = 0;
    let last = 0;
    let disposed = false;
    let viewTimer = 0;

    const add = (p: Particle) => { if (particles.length < MAX_PARTICLES) particles.push(p); };

    const sparks = (x: number, y: number, count: number, speed: number) => {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = speed * (0.3 + Math.random());
        add({
          x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
          age: 0, life: 0.3 + Math.random() * 0.5, size: 5 + Math.random() * 9, kind: 'spark',
        });
      }
    };

    /** Offset from the docked position, `q` = 0 (far away) .. 1 (locked). */
    const pathAt = (i: number, q: number) => {
      const def = PIECES[i], s = sprites[i];
      const sx = def.from[0] - s.cx, sy = def.from[1] - s.cy;
      const len = Math.hypot(sx, sy) || 1;
      const hx = (sx / len) * HOVER, hy = (sy / len) * HOVER;
      if (q >= APPROACH) {
        const snap = clamp01((q - SNAP) / (1 - SNAP));
        const left = 1 - snap * snap * snap; // slams home
        return { x: hx * left, y: hy * left };
      }
      const u = 1 - Math.pow(1 - q / APPROACH, 2.3);
      const mx = sx * 0.5 - sy * def.bend, my = sy * 0.5 + sx * def.bend;
      const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
      return { x: sx * a + mx * b + hx * c, y: sy * a + my * b + hy * c };
    };

    const pose = (i: number) => {
      const def = PIECES[i];
      const p = clamp01((time - def.at) / FLIGHT);
      const at = pathAt(i, p);
      const e = 0.012;
      const p0 = Math.max(0, p - e), p1 = Math.min(1, p + e);
      const a = pathAt(i, p0), b = pathAt(i, p1);
      const span = (p1 - p0) * FLIGHT || 1;
      const q = clamp01(p / APPROACH);
      const left = Math.pow(1 - q, 2);
      const snap = clamp01((p - SNAP) / (1 - SNAP));
      const hover = smooth((p - 0.6) / 0.2) * (1 - snap);
      return {
        p,
        dx: at.x + Math.sin(time * 31 + i) * 2.2 * hover,
        dy: at.y + Math.cos(time * 27 + i * 2) * 2.2 * hover,
        vx: (b.x - a.x) / span,
        vy: (b.y - a.y) / span,
        rot: def.spin * left * 0.9,
        // a tiny light in the distance that rushes past the camera and settles on the body
        grow: p >= 1 ? 1 : 0.1 + 1.2 * smooth(q / 0.72) - 0.16 * smooth((q - 0.72) / 0.28) - 0.14 * snap * snap,
        // tumbling, slower and slower, until it faces the body
        rx: left * (i % 3 ? 2.3 : -2.6) * (CALM[def.part] ?? 1),
        ry: left * Math.PI * (i % 2 ? 2 : -2) * 1.15 * (CALM[def.part] ?? 1),
        free: 1 - smooth((p - 0.8) / 0.2),
        // the halves swing apart on the way in and slam shut
        open: smooth((p - 0.46) / 0.22) * (1 - snap * snap),
        snap,
        heat: p < 1 ? 0 : 1 - smooth((time - def.at - FLIGHT) / COOL),
      };
    };

    /** The body is knocked back every time a piece hits it. */
    const recoil = () => {
      let x = 0, y = 0;
      if (reduce || !suitedRef.current) return { x, y };
      PIECES.forEach((def, i) => {
        const t = time - def.at - FLIGHT;
        if (t <= 0 || t > 0.85) return;
        const s = sprites[i];
        const len = Math.hypot(def.from[0] - s.cx, def.from[1] - s.cy) || 1;
        const k = 13 * Math.exp(-t * 8) * Math.sin(t * 26);
        x -= ((def.from[0] - s.cx) / len) * k;
        y -= ((def.from[1] - s.cy) / len) * k;
      });
      return { x, y };
    };

    const trail: ({ x: number; y: number } | null)[] = PIECES.map(() => null);

    /** Where a piece's rockets point and how hard they burn. */
    const exhaust = (i: number, a: ReturnType<typeof pose>, dir: number) => {
      const s = sprites[i];
      const speed = Math.hypot(a.vx, a.vy);
      // thrown against the direction of travel, sagging downwards while it hovers
      let x = (-a.vx * dir) / 700, y = (-a.vy * dir) / 700 + 0.4;
      const len = Math.hypot(x, y) || 1;
      x /= len; y /= len;
      return {
        x, y,
        thrust: clamp01(0.38 + speed / 1300),
        width: Math.max(13, Math.min(27, Math.min(s.rx, s.ry) * 0.5)) * (0.25 + a.grow * 0.75),
        reach: Math.min(s.rx, s.ry) * 0.55 * a.grow,
      };
    };

    const stamp = (img: HTMLCanvasElement, x: number, y: number, size: number, alpha: number) => {
      ctx.globalAlpha = clamp01(alpha);
      ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
    };

    /** Twin rocket plume behind a flying piece. */
    const drawPlume = (i: number, a: ReturnType<typeof pose>, now: number, dir: number) => {
      const s = sprites[i];
      const e = exhaust(i, a, dir);
      const alpha = smooth(a.p / 0.05) * (1 - smooth((a.p - 0.97) / 0.03));
      if (alpha <= 0) return;
      const frame = Math.floor(now / 45 + i * 2);
      ctx.globalCompositeOperation = 'lighter';
      // light thrown on everything around it
      stamp(ember, s.cx + a.dx, s.cy + a.dy, 300 * a.grow, alpha * (0.06 + 0.1 * e.thrust));
      ctx.save();
      ctx.translate(s.cx + a.dx + e.x * e.reach, s.cy + a.dy + e.y * e.reach);
      ctx.rotate(Math.atan2(-e.x, e.y));
      for (let k = -1; k <= 1; k += 2) {
        const wave = 1 + Math.sin(now / 23 + i * 3 + k) * 0.1;
        const len = e.width * (1.6 + e.thrust * 4.4) * wave;
        const tongue = flames[(frame + (k > 0 ? 3 : 0)) % flames.length];
        ctx.save();
        ctx.translate(k * e.width * 0.52, 0);
        ctx.globalAlpha = alpha * 0.55;
        ctx.drawImage(tongue, -e.width * 0.75, -4, e.width * 1.5, len);
        ctx.globalAlpha = alpha;
        ctx.drawImage(core, -e.width * 0.34, -4, e.width * 0.68, len * 0.48);
        ctx.restore();
      }
      ctx.restore();
      stamp(blue, s.cx + a.dx + e.x * e.reach, s.cy + a.dy + e.y * e.reach, e.width * 2.4, alpha * 0.55);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    };

    /** One half of a part, or both in the right order. */
    const drawPiece = (i: number, a: ReturnType<typeof pose>, which: 'both' | 'front' | 'back') => {
      const s = sprites[i];
      const slot = slots.get(i);
      ctx.save();
      ctx.globalAlpha = smooth(a.p / 0.08);
      ctx.translate(s.cx + a.dx, s.cy + a.dy);
      ctx.scale(a.grow, a.grow);
      if (plates && slot !== undefined) {
        const part = PIECES[i].part;
        const span = plates.span(part);
        const half = (back: boolean) => {
          const t = plates!.tile(slot, back);
          ctx.drawImage(plates!.canvas, t.sx, t.sy, t.size, t.size, -span / 2, -span / 2, span, span);
        };
        const turned = Math.cos(a.rx) * Math.cos(a.ry) < 0; // seen from behind: the back half is nearer
        if (which !== 'both') half(which === 'back');
        else { half(!turned); half(turned); }
      } else if (which !== 'back') {
        // no WebGL 2: the flat picture
        ctx.rotate(a.rot);
        ctx.drawImage(s.cold, s.x - s.cx, s.y - s.cy);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    };

    const fillPoly = (poly: number[], color: string) => {
      ctx.beginPath();
      for (let i = 0; i < poly.length; i += 2) ctx.lineTo(poly[i], poly[i + 1]);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    };

    /** 0 = dead, 1 = lit; stutters like a lamp starting up. */
    const bootUp = (since: number) => {
      const t = time - since;
      if (t <= 0) return 0;
      if (t >= 0.5 || reduce) return 1;
      return Math.sin(t * 58) > 0.1 - t * 2 ? smooth(t / 0.35) : 0.12;
    };

    /** Arc reactor and eyes. */
    const drawLights = (now: number, kick: { x: number; y: number }) => {
      const reactor = bootUp(REACTOR.at);
      const eyes = bootUp(IGNITE);
      ctx.save();
      ctx.translate(kick.x, kick.y);
      if (time >= REACTOR.seen && reactor < 1) fillPoly(REACTOR.poly, `rgba(14,16,26,${0.9 * (1 - reactor)})`);
      if (time >= IGNITE && eyes < 1) EYES.forEach(e => fillPoly(e.poly, `rgba(12,10,14,${0.92 * (1 - eyes)})`));
      ctx.globalCompositeOperation = 'lighter';
      const pulse = reduce ? 0.8 : 0.78 + Math.sin(now / 420) * 0.12;
      if (reactor > 0) {
        const surge = Math.max(0, 1 - Math.abs(time - REACTOR.at - 0.35) / 0.35);
        stamp(blue, REACTOR.x, REACTOR.y, 150 + surge * 260, reactor * (0.34 * pulse + surge * 0.5));
      }
      if (eyes > 0) {
        const glare = Math.max(0, 1 - Math.abs(time - IGNITE - 0.3) / 0.4);
        EYES.forEach(e => stamp(fire, e.x, e.y, 50 + glare * 90, eyes * (0.3 * pulse + glare * 0.6)));
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    };

    const step = (dt: number) => {
      const before = time;
      const dir = suitedRef.current ? 1 : -1;
      if (reduce) time = dir > 0 ? END : 0;
      else time = Math.min(END, Math.max(0, time + dt * (dir > 0 ? 1 : -UNDO_SPEED)));

      if (!reduce) {
        PIECES.forEach((def, i) => {
          const s = sprites[i];
          const { cx, cy } = s;
          const a = pose(i);
          const prev = trail[i];
          if (a.p > 0 && a.p < 1 && time !== before) {
            const e = exhaust(i, a, dir);
            const px = cx + a.dx + e.x * e.reach, py = cy + a.dy + e.y * e.reach;
            const qx = prev ? prev.x : px, qy = prev ? prev.y : py;
            // fire and smoke are laid along the whole stretch flown since the last frame
            const want = (16 + 44 * e.thrust) * dt;
            const n = Math.floor(want) + (Math.random() < want % 1 ? 1 : 0);
            for (let k = 0; k < n; k++) {
              const t = Math.random();
              const v = (160 + Math.random() * 280) * a.grow;
              add({
                x: qx + (px - qx) * t + (Math.random() - 0.5) * e.width * 0.8,
                y: qy + (py - qy) * t + (Math.random() - 0.5) * e.width * 0.8,
                vx: e.x * v + (Math.random() - 0.5) * 70, vy: e.y * v + (Math.random() - 0.5) * 70,
                age: 0, life: 0.22 + Math.random() * 0.34, size: e.width * (0.9 + Math.random() * 0.9), kind: 'fire',
              });
            }
            if (Math.random() < dt * 16) {
              const t = Math.random();
              add({
                x: qx + (px - qx) * t + e.x * 70 * a.grow, y: qy + (py - qy) * t + e.y * 70 * a.grow,
                vx: e.x * 60 + (Math.random() - 0.5) * 40, vy: e.y * 60 - 18,
                age: 0, life: 0.9 + Math.random() * 0.7, size: e.width * (1.3 + Math.random()), kind: 'smoke',
              });
            }
            if (Math.random() < dt * 30) sparks(px, py, 1, 160);
            trail[i] = { x: px, y: py };
          } else trail[i] = null;

          const lock = def.at + FLIGHT;
          if (before < lock !== time < lock) {
            const len = Math.hypot(def.from[0] - cx, def.from[1] - cy) || 1;
            const nx = (def.from[0] - cx) / len, ny = (def.from[1] - cy) / len;
            const big = Math.min(1.5, 0.5 + (s.rx + s.ry) / 160);
            sparks(cx, cy, Math.round(16 * big), 420);
            // pressurised gas blown out of the joint
            for (let k = 0; k < 7; k++) {
              const ang = Math.random() * Math.PI * 2;
              const ox = Math.cos(ang), oy = Math.sin(ang);
              const v = 120 + Math.random() * 160;
              add({
                x: cx + ox * s.rx * 0.8, y: cy + oy * s.ry * 0.8,
                vx: ox * v + nx * 60, vy: oy * v + ny * 60 - 30,
                age: 0, life: 0.25 + Math.random() * 0.3, size: 26 + Math.random() * 30, kind: 'fire',
              });
              if (k % 3 === 0) {
                add({
                  x: cx + ox * s.rx, y: cy + oy * s.ry, vx: ox * v * 0.7, vy: oy * v * 0.7 - 20,
                  age: 0, life: 0.7 + Math.random() * 0.5, size: 44 + Math.random() * 40, kind: 'smoke',
                });
              }
            }
          }
        });

        // the thrusters light with a blast
        if (before < IGNITE && time >= IGNITE) {
          for (const j of JETS) {
            sparks(j.x, j.y, 18, 460);
            for (let k = 0; k < 16; k++) {
              const ang = Math.random() * Math.PI * 2;
              const v = 90 + Math.random() * 200;
              add({
                x: j.x, y: j.y + 20, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v * 0.5 + 120,
                age: 0, life: 0.5 + Math.random() * 0.4, size: 60 + Math.random() * 60, kind: k % 2 ? 'fire' : 'smoke',
              });
            }
          }
        }

        const power = smooth((time - IGNITE) / COOL);
        if (power > 0.02) {
          for (const j of JETS) {
            const want = 55 * dt * power;
            const n = Math.floor(want) + (Math.random() < want % 1 ? 1 : 0);
            for (let k = 0; k < n; k++) {
              const v = (400 + Math.random() * 150) * j.size;
              add({
                x: j.x + (Math.random() - 0.5) * 14, y: j.y + Math.random() * 10,
                vx: j.dx * v + (Math.random() - 0.5) * 80, vy: j.dy * v,
                age: 0, life: 0.5 + Math.random() * 0.26, size: (78 + Math.random() * 44) * j.size, kind: 'flame',
              });
            }
          }
        }
      }

      for (const p of particles) {
        p.age += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === 'smoke') { p.vx *= 1 - 1.2 * dt; p.vy *= 1 - 1.2 * dt; }
        if (p.kind === 'spark') { p.vy += 240 * dt; p.vx *= 1 - 1.5 * dt; }
      }
      particles = particles.filter(p => p.age < p.life);
    };

    const drawFire = () => {
      ctx.globalCompositeOperation = 'lighter';
      for (const p of particles) {
        if (p.kind !== 'fire') continue;
        const t = p.age / p.life;
        stamp(fire, p.x, p.y, p.size * (0.65 + t * 1.2), (1 - t) * 0.6);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    };

    const view = (g: CanvasRenderingContext2D) => {
      g.imageSmoothingQuality = 'high';
      // the layers hold just the figure, the main canvas also the airspace around it
      if (g === ctx) g.setTransform(scale, 0, 0, scale, Math.round(PAD.x * scale), Math.round(PAD.top * scale));
      else g.setTransform(scale, 0, 0, scale, 0, 0);
    };

    const draw = (now: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!photo || !armor) return;
      const moving = time > 0 && time < END;
      const armored = moving ? told.armored : time >= END;
      if (moving !== told.moving || armored !== told.armored) {
        told = { armored, moving };
        setRest(told);
      }
      // the touch layer takes over the figure once it shows the same photo
      const handOver = !moving && shownRef.current.armored === armored;
      if (touchRef.current) touchRef.current.style.opacity = handOver ? '1' : '0';
      const touching = handOver && shownRef.current.touching;
      view(ctx);

      for (const p of particles) {
        if (p.kind !== 'smoke') continue;
        const t = p.age / p.life;
        stamp(smoke, p.x, p.y, p.size * (0.7 + t * 1.6), smooth(t / 0.15) * (1 - t) * 0.3);
      }
      const kick = recoil();
      const dir = suitedRef.current ? 1 : -1;

      // exhaust sits behind the figure
      ctx.globalCompositeOperation = 'lighter';
      for (const p of particles) {
        if (p.kind !== 'flame') continue;
        const t = p.age / p.life;
        // narrow blue jet that swells into a soft ball of fire
        const size = p.size * (0.4 + t * 1.15);
        if (t < 0.65) stamp(blue, p.x, p.y, size, (1 - smooth((t - 0.3) / 0.35)) * 0.42);
        if (t > 0.36) stamp(ember, p.x, p.y, size * 1.5, smooth((t - 0.36) / 0.25) * (1 - smooth((t - 0.6) / 0.4)) * 0.25);
      }
      const thrust = smooth((time - IGNITE) / COOL);
      if (thrust > 0) {
        JETS.forEach((j, i) => {
          const wave = reduce ? 0 : Math.sin(now / 38 + i * 2) * 0.07 + Math.sin(now / 15 + i * 5) * 0.05;
          const len = CORE * j.size * thrust * (1 + wave);
          const wide = 46 * j.size * (1 + wave * 0.5);
          ctx.save();
          ctx.translate(j.x, j.y);
          ctx.rotate(Math.atan2(-j.dx, j.dy));
          ctx.globalAlpha = thrust * 0.62;
          const tongue = flames[(Math.floor(now / 50) + i * 2) % flames.length];
          ctx.drawImage(tongue, -wide * 1.05, -6, wide * 2.1, len * 1.75);
          ctx.globalAlpha = thrust * 0.55;
          ctx.drawImage(core, -wide, -10, wide * 2, len * 1.15);
          ctx.globalAlpha = thrust;
          ctx.drawImage(core, -wide * 0.4, -6, wide * 0.8, len * 0.8);
          ctx.restore();
        });
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;

      if (handOver) {
        // the exhaust stays behind the figure drawn underneath
        ctx.globalCompositeOperation = 'destination-out';
        ctx.drawImage(armored ? armor : photo, 0, 0, W, H);
        ctx.globalCompositeOperation = 'source-over';
      } else if (time <= 0) {
        ctx.drawImage(photo, 0, 0, W, H);
      } else if (time >= END) {
        ctx.drawImage(armor, 0, 0, W, H);
      } else {
        const poses = PIECES.map((_, i) => pose(i));
        const flying = (a: typeof poses[number]) => a.p > 0 && a.p < 1;
        // far-away pieces swing around behind the body
        const behind = (a: typeof poses[number]) => flying(a) && a.grow < 0.62;
        slots.clear();
        const air = poses.map((_, i) => i).filter(i => flying(poses[i])).slice(0, MAX_FLYING);
        air.forEach((i, slot) => slots.set(i, slot));
        plates?.render(air.map((i) => {
          const a = poses[i];
          return { part: PIECES[i].part, rx: a.rx, ry: a.ry, rz: a.rot, open: a.open * 0.62, free: a.free };
        }));
        // open around him: the back half passes behind the body
        const around = (a: typeof poses[number]) => a.p > 0.6;
        poses.forEach((a, i) => {
          if (!behind(a)) return;
          drawPlume(i, a, now, dir);
          drawPiece(i, a, 'both');
        });
        poses.forEach((a, i) => { if (flying(a) && !behind(a) && around(a)) drawPiece(i, a, 'back'); });

        const key = poses.map(a => (a.p >= 1 ? 1 : 0)).join('');
        if (key !== bodyKey) {
          bodyKey = key;
          bctx.setTransform(1, 0, 0, 1, 0, 0);
          bctx.globalCompositeOperation = 'source-over';
          bctx.clearRect(0, 0, body.width, body.height);
          view(bctx);
          if (key.includes('0')) {
            bctx.drawImage(photo, 0, 0, W, H);
            bctx.globalCompositeOperation = 'destination-out';
            poses.forEach((a, i) => { if (a.p >= 1) bctx.drawImage(sprites[i].mask, sprites[i].x, sprites[i].y); });
            bctx.globalCompositeOperation = 'source-over';
          }
          poses.forEach((a, i) => { if (a.p >= 1) bctx.drawImage(sprites[i].cold, sprites[i].x, sprites[i].y); });
        }
        lctx.setTransform(1, 0, 0, 1, 0, 0);
        lctx.globalAlpha = 1;
        lctx.globalCompositeOperation = 'copy';
        lctx.drawImage(body, 0, 0);
        view(lctx);
        lctx.globalCompositeOperation = 'destination-out';
        poses.forEach((a, i) => {
          if (a.snap <= 0 || a.p >= 1) return;
          lctx.globalAlpha = smooth(a.snap);
          lctx.drawImage(sprites[i].mask, sprites[i].x, sprites[i].y);
        });
        // the rockets light up the suit as they come in
        lctx.globalCompositeOperation = 'source-atop';
        poses.forEach((a, i) => {
          if (!flying(a) || a.grow < 0.62) return;
          const p = sprites[i];
          const size = 420;
          // its shadow gathers under it as it closes in
          const near = smooth((a.p - 0.5) / 0.35);
          if (near > 0) {
            const off = 16 * a.free;
            lctx.globalAlpha = 0.62 * near;
            lctx.drawImage(p.shadow, p.x - 32 + a.dx * 0.8 + off * 0.6, p.y - 32 + a.dy * 0.8 + off, p.w + 64, p.h + 64);
          }
          lctx.globalAlpha = 0.2 * smooth((a.p - 0.3) / 0.3);
          lctx.drawImage(ember, p.cx + a.dx - size / 2, p.cy + a.dy - size / 2, size, size);
        });
        ctx.drawImage(layer, kick.x, kick.y, layer.width / scale, layer.height / scale);

        // seams still cooling
        ctx.globalCompositeOperation = 'lighter';
        poses.forEach((a, i) => {
          if (a.p < 1 || a.heat <= 0.01) return;
          ctx.globalAlpha = a.heat;
          ctx.drawImage(sprites[i].hot, sprites[i].x + kick.x, sprites[i].y + kick.y);
        });
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        drawLights(now, kick);

        drawFire();
        poses.forEach((a, i) => {
          if (flying(a) && !behind(a)) drawPlume(i, a, now, dir);
        });
        poses.forEach((a, i) => {
          if (flying(a) && !behind(a)) drawPiece(i, a, around(a) ? 'front' : 'both');
        });
        // the seams flare up as a piece hits
        ctx.globalCompositeOperation = 'lighter';
        poses.forEach((_, i) => {
          const t = time - PIECES[i].at - FLIGHT;
          if (t < 0 || t > 0.2) return;
          const p = sprites[i];
          ctx.globalAlpha = 1 - t / 0.2;
          ctx.drawImage(p.hot, p.x + kick.x, p.y + kick.y);
        });
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }

      if (time >= END && !touching) drawLights(now, kick);
      if (time <= 0 || time >= END) drawFire();
      ctx.globalCompositeOperation = 'lighter';
      const power = smooth((time - IGNITE) / COOL);
      if (power > 0) {
        const flicker = reduce ? 1 : 0.9 + Math.sin(now / 45) * 0.06 + Math.sin(now / 17) * 0.04;
        for (const j of JETS) {
          const size = (j.hand ? 130 : 140) * flicker;
          const y = j.y + (j.hand ? 4 : 10);
          stamp(blue, j.x, y, size, power * 0.5);
          stamp(blue, j.x, y, size * 0.36, power);
        }
      }
      for (const p of particles) {
        if (p.kind !== 'spark') continue;
        const t = 1 - p.age / p.life;
        stamp(fire, p.x, p.y, p.size * (0.5 + t), t);
      }
      ctx.globalAlpha = 1;
    };

    /** Touch every texture once, so the GPU does not upload them all in the middle of the flight. */
    const warmUp = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 0.004;
      [...sprites.flatMap(p => [p.cold, p.hot, p.shadow, p.mask]), ...flames, core, blue, fire, ember, smoke]
        .forEach(c => ctx.drawImage(c, 0, 0, 2, 2));
      if (armor) ctx.drawImage(armor, 0, 0, 2, 2);
      draw(performance.now());
    };

    const tick = (now: number) => {
      raf = 0;
      if (!visible || document.hidden || !armor) return;
      const dt = last ? Math.max(0, Math.min(0.12, (now - last) / 1000)) : 1 / 60;
      last = now;
      step(dt);
      draw(now);
      const resting = particles.length === 0 && (suitedRef.current ? reduce : time <= 0);
      if (!resting) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (disposed || raf || !visible || document.hidden || !armor) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    wakeRef.current = wake;

    const resize = () => {
      // oversample on 1x screens: fine panel lines alias badly otherwise
      const dpr = Math.min(1.6, Math.max(1.35, window.devicePixelRatio || 1));
      scale = Math.max(0.05, (host.clientWidth / W) * dpr);
      canvas.width = Math.round(CW * scale);
      layer.width = body.width = Math.round(W * scale);
      canvas.height = Math.round(CH * scale);
      layer.height = body.height = Math.round(H * scale);
      bodyKey = '';
      draw(performance.now());
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    io.observe(host);

    // give the visitor a moment with the photo before the armour arrives
    const firstView = new IntersectionObserver(([entry]) => {
      window.clearTimeout(viewTimer);
      if (!entry.isIntersecting) return;
      viewTimer = window.setTimeout(() => {
        firstView.disconnect();
        firstViewRef.current?.();
      }, 1200);
    }, { threshold: 0.6 });

    document.addEventListener('visibilitychange', wake);

    // cutting the parts is spread over several tasks, so scrolling stays smooth meanwhile
    const breathe = () => new Promise<void>(resolve => { window.setTimeout(resolve, 0); });
    Promise.all([loadImage(src), loadImage(armorSrc), loadImage(platesSrc)]).then(async ([a, b, c]) => {
      if (disposed) return;
      const map = readMap(c, a, b);
      const cutOut: Sprite[] = [];
      for (const def of PIECES) {
        await breathe();
        if (disposed) return;
        cutOut.push(buildSprite(def.part, map, b));
      }
      const solids = createArmorPlates(unlit(b), map.metal, map.height, W, H);
      if (disposed) { solids?.dispose(); return; }
      plates = solids;
      sprites = cutOut;
      photo = a;
      armor = b;
      resize();
      warmUp();
      wake();
      firstView.observe(host);
    }).catch(() => { /* nothing to animate without the images */ });

    return () => {
      disposed = true;
      plates?.dispose();
      cancelAnimationFrame(raf);
      window.clearTimeout(viewTimer);
      ro.disconnect();
      io.disconnect();
      firstView.disconnect();
      document.removeEventListener('visibilitychange', wake);
      wakeRef.current = () => {};
    };
  }, [src, armorSrc, platesSrc]);

  return (
    <div ref={hostRef} className="relative w-full h-full" style={{ touchAction: 'pan-y' }}>
      <div ref={touchRef} className="absolute inset-0" style={{ opacity: 0 }}>
        <ArmorReveal
          src={src}
          revealSrc={armorSrc}
          effect="armor"
          fit="contain"
          transparentPaper
          flipped={rest.armored}
          instant
          interactive={!rest.moving}
          revealRadius={80}
          intro={false}
          onDrawn={onDrawn}
          style={{ touchAction: 'pan-y' }}
        />
      </div>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: `${(-PAD.x / W) * 100}%`,
          top: `${(-PAD.top / H) * 100}%`,
          width: `${(CW / W) * 100}%`,
          height: `${(CH / H) * 100}%`,
          maxWidth: 'none',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};

export default SuitUp;
