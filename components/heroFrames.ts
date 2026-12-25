/* Scroll-scrubbed frame player for the hero portrait.

   Two tiers of the same 96 frames:
   - sd (1024x720): all decoded up front as ImageBitmaps (off the main thread), so
     any scroll position can be painted instantly, with no decode stall.
   - hd (2048x1440, AI-upscaled): downloaded in the background as compressed blobs;
     the frames around the current position (and ahead of the scroll) are decoded
     straight to the canvas's exact pixel size, so painting is a 1:1 copy: no
     resampling, no softness, even while the figure is turning.

   Every paint shows exactly one photo (never a cross-fade of two, which reads as a
   blurry double image), and the canvas is snapped to whole device pixels.

   Nothing per frame goes through React. Scroll sets a target; one rAF loop eases
   toward it, paints the canvas, and calls onFrame for the HUD. The loop sleeps
   while the hero is off screen or nothing is moving. */

export const FRAME_COUNT = 96;
/* Bump whenever the frames are re-rendered, so browsers never show a cached old set. */
const FRAME_VERSION = '2026-12-25a';
const frameName = (i: number) => `frame-${String(i + 1).padStart(3, '0')}.webp?v=${FRAME_VERSION}`;
const sdSrc = (i: number) => `/portrait-frames/sd/${frameName(i)}`;
const hdSrc = (i: number) => `/portrait-frames/hd/${frameName(i)}`;

type Drawable = ImageBitmap | HTMLImageElement;

/* First frame, then coarse-to-fine passes: wherever the visitor scrolls to, a
   loaded frame is always close by. */
const loadOrder = (() => {
  const order: number[] = [];
  const seen = new Set<number>();
  for (let step = 32; step >= 1; step = Math.floor(step / 2)) {
    for (let i = 0; i < FRAME_COUNT; i += step) {
      if (!seen.has(i)) { seen.add(i); order.push(i); }
    }
  }
  return order;
})();

const canBitmap = typeof window !== 'undefined' && 'createImageBitmap' in window;
let canResize = true; // createImageBitmap resize options (missing in a few older browsers)

async function decodeBlob(blob: Blob, width = 0, height = 0): Promise<Drawable> {
  if (canBitmap) {
    if (width && height && canResize) {
      try {
        return await createImageBitmap(blob, { resizeWidth: width, resizeHeight: height, resizeQuality: 'high' });
      } catch {
        canResize = false;
      }
    }
    return createImageBitmap(blob);
  }
  const url = URL.createObjectURL(blob);
  const image = new Image();
  image.src = url;
  try { await image.decode(); } finally { URL.revokeObjectURL(url); }
  return image;
}

async function fetchBlob(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.blob();
}

const release = (item: Drawable | null) => {
  if (item && 'close' in item) item.close();
};

export interface FramePlayerOptions {
  track: HTMLElement;
  canvas: HTMLCanvasElement;
  figure: HTMLElement;
  onReady: () => void;
  onFrame: (progress: number) => void;
}

export function startFramePlayer({ track, canvas, figure, onReady, onFrame }: FramePlayerOptions) {
  const context = canvas.getContext('2d', { alpha: true });
  if (!context) return () => undefined;

  const controller = new AbortController();
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const small = window.matchMedia('(max-width: 760px)').matches;
  const sd: (Drawable | null)[] = new Array(FRAME_COUNT).fill(null);
  const hd: (Drawable | null)[] = new Array(FRAME_COUNT).fill(null);
  const hdBlobs: (Blob | null)[] = new Array(FRAME_COUNT).fill(null);
  const hdPending = new Set<number>();
  const HD_PARALLEL = small ? 2 : 3;
  /* Decoded hd frames kept in memory: as many as fit a budget at the canvas size. */
  const HD_BUDGET = (small ? 140 : 360) * 1024 * 1024;
  let hdRadius = 6;
  let hdSize = ''; // the canvas size the cached hd frames were decoded for

  let disposed = false;
  let visible = true;
  let target = 0;
  let current = 0;
  let direction = 1;
  let paintedKey = '';
  let generation = 0; // bumps whenever a new frame lands, forcing a repaint
  let raf = 0;
  let running = false;
  let lastTime = 0;
  let lastReported = -1;
  let useHd = false;
  /* How fast the turn is moving (progress per second, smoothed). Only a very hard
     flick stops new hd frames from being decoded. */
  let speed = 0;
  const FLICK = 1.6;
  /* While turning, a sharp photo a frame or two away beats a soft one of the exact
     angle: neighbouring frames differ by under four degrees. */
  const NEAR = 3;

  const dropHd = () => {
    hd.forEach(release);
    hd.fill(null);
  };

  /* ---------- sizing: whole device pixels, so the 1:1 copy stays crisp ---------- */
  const sizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = '';
    canvas.style.height = '';
    canvas.style.transform = '';
    const box = canvas.getBoundingClientRect();
    const width = Math.round(box.width * dpr);
    const height = Math.round(box.height * dpr);
    if (!width || !height) return;
    canvas.style.width = `${width / dpr}px`;
    canvas.style.height = `${height / dpr}px`;
    const shiftX = Math.round(box.left * dpr) / dpr - box.left;
    const shiftY = Math.round(box.top * dpr) / dpr - box.top;
    if (Math.abs(shiftX) > 0.001 || Math.abs(shiftY) > 0.001) {
      canvas.style.transform = `translate(${shiftX.toFixed(3)}px, ${shiftY.toFixed(3)}px)`;
    }
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      paintedKey = '';
    }
    // The sd frames are 720 px tall; anything drawn taller needs hd.
    useHd = canvas.height > 760;
    const size = `${width}x${height}`;
    if (size !== hdSize) {
      hdSize = size;
      dropHd(); // decoded for the old size: re-decode at the new one
    }
    hdRadius = Math.max(4, Math.min(20, Math.floor(HD_BUDGET / (width * height * 4) / 2) - 2));
  };

  /* ---------- painting: exactly one photo, never a blend ---------- */
  const nearest = (list: (Drawable | null)[], index: number) => {
    if (list[index]) return index;
    for (let offset = 1; offset < FRAME_COUNT; offset += 1) {
      if (index - offset >= 0 && list[index - offset]) return index - offset;
      if (index + offset < FRAME_COUNT && list[index + offset]) return index + offset;
    }
    return -1;
  };

  const frameAt = (position: number) => Math.min(FRAME_COUNT - 1, Math.max(0, Math.round(position * (FRAME_COUNT - 1))));

  const paint = (position: number) => {
    const index = frameAt(position);
    const close = useHd ? nearest(hd, index) : -1;
    const sharp = close >= 0 && Math.abs(close - index) <= NEAR;
    const shown = sharp ? close : nearest(sd, index);
    if (shown < 0) return;
    const key = `${shown}:${generation}:${sharp ? 1 : 0}`;
    if (key === paintedKey) return;
    const image = sharp ? hd[shown]! : sd[shown]!;

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.globalAlpha = 1;
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    if (image.width === canvas.width && image.height === canvas.height) {
      context.drawImage(image, 0, 0); // pre-sized hd frame: a plain 1:1 copy
    } else {
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
    }
    paintedKey = key;
  };

  /* ---------- hd window: decode around (and ahead of) the current frame ---------- */
  const refreshHdWindow = () => {
    if (!useHd || disposed || speed > FLICK) return;
    const centre = frameAt(current);
    const keep = hdRadius + 2;
    for (let i = 0; i < FRAME_COUNT; i += 1) {
      if (hd[i] && Math.abs(i - centre) > keep) {
        release(hd[i]);
        hd[i] = null;
      }
    }
    /* Closest first, leaning in the direction of the scroll: the frame just about
       to be shown is decoded before the one just left behind. */
    const ahead = direction >= 0 ? 1 : -1;
    for (let offset = 0; offset <= hdRadius && hdPending.size < HD_PARALLEL; offset += 1) {
      const candidates = offset === 0
        ? [centre]
        : [centre + ahead * offset, centre + ahead * (offset + 1), centre - ahead * offset];
      for (const i of candidates) {
        if (i < 0 || i >= FRAME_COUNT || Math.abs(i - centre) > hdRadius) continue;
        if (hd[i] || !hdBlobs[i] || hdPending.has(i) || hdPending.size >= HD_PARALLEL) continue;
        hdPending.add(i);
        const size = hdSize;
        decodeBlob(hdBlobs[i]!, canvas.width, canvas.height)
          .then((drawable) => {
            const now = frameAt(current);
            if (disposed || size !== hdSize || Math.abs(i - now) > keep) { release(drawable); return; }
            release(hd[i]);
            hd[i] = drawable;
            wake();
          })
          .catch(() => undefined)
          .finally(() => { hdPending.delete(i); refreshHdWindow(); });
      }
    }
  };

  /* ---------- the loop ---------- */
  const tick = (now: number) => {
    const dt = lastTime ? Math.min(64, now - lastTime) : 16;
    lastTime = now;
    const instant = reduceMotion.matches;
    /* Frame-rate independent easing: tracks the wheel or finger tightly and
       settles in a fraction of a second; it never plays on by itself. */
    const ease = instant ? 1 : 1 - Math.exp(-dt / 85);
    const before = frameAt(current);
    if (target !== current) direction = target > current ? 1 : -1;
    const previous = current;
    current += (target - current) * ease;
    if (Math.abs(target - current) < 0.0002) current = target;
    const instantSpeed = Math.abs(current - previous) / (dt / 1000);
    speed += (instantSpeed - speed) * (instantSpeed > speed ? 0.6 : 0.15);
    if (current === target) speed = 0;

    paint(current);
    if (Math.abs(current - lastReported) > 0.00005) {
      lastReported = current;
      onFrame(current);
    }
    if (frameAt(current) !== before || current === target) refreshHdWindow();

    if (current === target || !visible || disposed) {
      running = false;
      lastTime = 0;
      return;
    }
    raf = window.requestAnimationFrame(tick);
  };

  function wake() {
    if (running || disposed || !visible) return;
    running = true;
    raf = window.requestAnimationFrame(tick);
  }

  const readScroll = () => {
    const bounds = track.getBoundingClientRect();
    const range = Math.max(1, track.offsetHeight - window.innerHeight);
    target = Math.min(1, Math.max(0, -bounds.top / range));
    wake();
  };

  const onResize = () => { sizeCanvas(); readScroll(); generation += 1; refreshHdWindow(); wake(); };
  // The figure slides in on load; snap again once it has landed.
  const onSettled = (event: TransitionEvent) => {
    if (event.target === figure && event.propertyName === 'translate') onResize();
  };

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) { generation += 1; wake(); }
  });
  observer.observe(track);

  /* ---------- loading ---------- */
  const loadSd = async () => {
    let cursor = 1;
    // Frame 1 alone first, so the figure appears as soon as possible.
    try {
      const first = await decodeBlob(await fetchBlob(sdSrc(loadOrder[0]), controller.signal));
      if (disposed) { release(first); return; }
      sd[loadOrder[0]] = first;
      generation += 1;
      onReady();
      wake();
    } catch { /* keep going with the rest */ }
    const worker = async () => {
      while (!disposed && cursor < loadOrder.length) {
        const index = loadOrder[cursor];
        cursor += 1;
        try {
          const drawable = await decodeBlob(await fetchBlob(sdSrc(index), controller.signal));
          if (disposed) { release(drawable); return; }
          sd[index] = drawable;
          generation += 1;
          wake();
        } catch { /* a missing frame falls back to its neighbour */ }
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
  };

  const loadHdBlobs = async () => {
    // Fetch in order of distance from where the visitor currently is.
    const centre = frameAt(current);
    const order = Array.from({ length: FRAME_COUNT }, (_, i) => i)
      .sort((a, b) => Math.abs(a - centre) - Math.abs(b - centre));
    let cursor = 0;
    const worker = async () => {
      while (!disposed && cursor < order.length) {
        const index = order[cursor];
        cursor += 1;
        if (hdBlobs[index]) continue;
        try {
          hdBlobs[index] = await fetchBlob(hdSrc(index), controller.signal);
          refreshHdWindow();
        } catch { /* sd stays in place for that frame */ }
      }
    };
    await Promise.all(Array.from({ length: 4 }, worker));
  };

  sizeCanvas();
  readScroll();
  current = target;
  // The first thing anyone sees: fetch its sharp version before everything else.
  if (useHd) {
    const first = frameAt(current);
    fetchBlob(hdSrc(first), controller.signal)
      .then((blob) => { hdBlobs[first] = blob; refreshHdWindow(); })
      .catch(() => undefined);
  }
  loadSd()
    .then(() => { if (!disposed && useHd) return loadHdBlobs(); return undefined; })
    .catch(() => undefined);

  window.addEventListener('scroll', readScroll, { passive: true });
  window.addEventListener('resize', onResize);
  figure.addEventListener('transitionend', onSettled);
  wake();

  return () => {
    disposed = true;
    controller.abort();
    observer.disconnect();
    window.cancelAnimationFrame(raf);
    window.removeEventListener('scroll', readScroll);
    window.removeEventListener('resize', onResize);
    figure.removeEventListener('transitionend', onSettled);
    sd.forEach(release);
    dropHd();
  };
}
