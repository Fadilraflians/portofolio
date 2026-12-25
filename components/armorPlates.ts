/* The parts of the suit as solid objects. Every part of the armour picture is laid over the relief of the
   body (public/ironman-plates.webp: red = part number, green = height), given a thickness, an inside and,
   for limbs, a second half, so it can turn in the air, swing open and close around him.
   Closed and facing the viewer a part looks exactly like the picture it was cut from. */

export interface PlateState {
  part: number;
  /** Turn in radians: nod, spin, roll. */
  rx: number; ry: number; rz: number;
  /** 0 closed .. 1 the two halves swung apart. */
  open: number;
  /** 1 in free flight .. 0 docked: no perspective, no added light. */
  free: number;
}
interface Part {
  x: number; y: number; w: number; h: number;
  /** Middle of the visible metal: the point it turns around. */
  cx: number; cy: number;
  tube: boolean;
  count: number;
  vao: WebGLVertexArrayObject;
  mask: WebGLTexture;
}
export interface ArmorPlates {
  canvas: HTMLCanvasElement;
  /** Draws the parts into tiles; `tile(i, back)` tells where they are. */
  render: (states: PlateState[]) => void;
  tile: (slot: number, back: boolean) => { sx: number; sy: number; size: number };
  /** Edge of a tile in image units, centred on the part. */
  span: (part: number) => number;
  part: (part: number) => { cx: number; cy: number };
  dispose: () => void;
}

const TILE = 440; // px
const COLS = 6;
const ROWS = 3;
export const MAX_FLYING = (COLS * ROWS) / 2;
const STEP = 5; // image units between mesh points
const LAYERS = 7; // the thickness is built from this many sheets
const THICK = 11;

const VERT = `#version 300 es
in vec3 pos; in vec3 nrm;
uniform vec2 centre, tileAt, tileSize; uniform vec3 turn; uniform float span, free, open, back, depth, midZ, side;
out vec3 vN, vRest, vP; out vec2 vAt;
mat3 rot(vec3 a){
  vec3 s = sin(a), c = cos(a);
  return mat3(c.z, s.z, 0., -s.z, c.z, 0., 0., 0., 1.)
       * mat3(1., 0., 0., 0., c.x, s.x, 0., -s.x, c.x)
       * mat3(c.y, 0., -s.y, 0., 1., 0., s.y, 0., c.y);
}
void main(){
  vec3 n = normalize(nrm);
  vec3 p = pos - n * depth;                       // sheets lie inwards from the painted surface
  p.xy -= centre; p.z -= midZ;
  if (back > 0.5) { p.z = -p.z - 2.0 * midZ; n.z = -n.z; }
  // the halves are hinged along the limb
  float a = open * (back > 0.5 ? -1.0 : 1.0) * side;
  float hx = -sign(side) * span * 0.17;
  mat3 hinge = rot(vec3(0., a, 0.));
  vec3 pivot = vec3(hx, 0., -midZ);
  p = hinge * (p - pivot) + pivot; n = hinge * n;
  mat3 R = rot(turn);
  p = R * p; n = R * n;
  vN = n; vRest = normalize(nrm); vP = p; vAt = pos.xy;
  float persp = mix(1.0, 1150.0 / (1150.0 - p.z), free);
  vec2 ndc = p.xy * persp / (span * 0.5);
  gl_Position = vec4(tileAt + vec2(ndc.x, -ndc.y) * tileSize, -p.z / 1200.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec3 vN, vRest, vP; in vec2 vAt; out vec4 o;
uniform sampler2D armor, mask;
uniform vec2 size; uniform vec4 box; uniform float layer, free, back, face;

// a dark room with two long softboxes and a warm lamp, mirrored in the metal
vec3 room(vec3 r){
  float a = smoothstep(0.62, 0.98, 1.0 - abs(r.x * 0.9 + r.y * 0.25 + 0.42) * 1.9) * smoothstep(-0.5, 0.2, r.z);
  float b = smoothstep(0.70, 1.0, 1.0 - abs(r.x - 0.62) * 2.6) * smoothstep(-0.7, 0.1, r.z);
  float top = smoothstep(0.2, 1.0, -r.y);
  return vec3(0.80, 0.92, 1.0) * a * 0.85 + vec3(1.0, 0.80, 0.52) * b * 0.7 + vec3(0.20, 0.42, 0.36) * top * 0.45;
}
float lum(vec2 uv){ return dot(texture(armor, uv).rgb, vec3(0.3, 0.59, 0.11)); }

void main(){
  vec3 m = texture(mask, (vAt - box.xy) / box.zw).rgb; // coverage, distance to the edge, rounded outline
  float cover = smoothstep(0.32, 0.68, m.r) * mix(1.0, smoothstep(0.44, 0.56, m.b), smoothstep(0.0, 0.35, free));
  if (cover < 0.02) discard;
  float rim = mix(m.g * 16.0, min(m.g * 16.0, max(0.0, m.b - 0.5) * 26.0), smoothstep(0.0, 0.35, free));
  bool outer = layer < 0.5, inner = layer > ${(LAYERS - 1.5).toFixed(1)};
  if (!outer && !inner && rim > 3.5) discard;     // the sheets in between only show at the edge
  vec3 n = normalize(vN);
  bool seenInside = n.z < 0.0;
  vec2 uv = vAt / size;
  vec3 col;
  if (outer && !seenInside) {
    vec4 t = texture(armor, uv);
    vec3 paint = t.rgb / max(t.a, 0.01);
    if (back > 0.5 && face > 0.5) paint = vec3(0.26, 0.03, 0.05);
    // engraved lines of the picture tilt the surface a little
    vec2 e = 1.6 / size;
    vec2 g = vec2(lum(uv + vec2(e.x, 0.)) - lum(uv - vec2(e.x, 0.)), lum(uv + vec2(0., e.y)) - lum(uv - vec2(0., e.y)));
    vec3 k = normalize(n + vec3(-g * 0.7, 0.0));
    vec3 key = normalize(vec3(-0.45, -0.6, 0.66));
    float now = max(dot(k, key), 0.0), rest = max(dot(normalize(vRest), key), 0.0);
    float light = clamp((0.34 + 0.95 * now) / (0.34 + 0.95 * rest), 0.35, 1.45);
    vec3 r = reflect(vec3(0.0, 0.0, -1.0), k);
    float fres = pow(1.0 - max(k.z, 0.0), 3.0);
    vec3 lit = paint * light * 0.92 + room(r) * (0.10 + 0.55 * paint.g + fres * 0.45);
    lit += vec3(0.75, 0.86, 1.0) * smoothstep(2.6, 0.4, rim) * (0.10 + 0.42 * now); // bevelled edge
    col = mix(paint, lit, free);
  } else if (inner || seenInside) {
    // the inside: padding between ribs, with small contacts
    vec2 c = vAt - box.xy;
    float rib = smoothstep(0.0, 0.16, abs(fract((c.y + c.x * 0.18) / 19.0) - 0.5)) ;
    float cell = smoothstep(0.42, 0.5, abs(fract(c.x / 11.0 + floor(c.y / 19.0) * 0.5) - 0.5));
    vec3 nn = seenInside ? -n : n;
    float d = 0.35 + 0.65 * max(nn.z, 0.0);
    col = mix(vec3(0.17, 0.18, 0.20), mix(vec3(0.050, 0.055, 0.066), vec3(0.09, 0.10, 0.115), cell), rib) * d;
    col += room(reflect(vec3(0., 0., -1.), nn)) * 0.10 * (1.0 - rib * 0.7);
    float led = step(0.965, fract(sin(dot(floor(c / vec2(22.0, 38.0)), vec2(12.9, 78.2))) * 43758.5)) ;
    col += vec3(0.35, 0.8, 1.0) * led * smoothstep(3.2, 1.2, length(mod(c, vec2(22.0, 38.0)) - vec2(11.0, 19.0)));
    col = mix(vec3(0.30, 0.32, 0.36) * d + room(reflect(vec3(0., 0., -1.), nn)) * 0.4, col, smoothstep(1.2, 2.6, rim)); // turned-in lip
  } else {
    // the cut edge: bare machined metal
    float s = layer / ${(LAYERS - 1).toFixed(1)};
    vec3 r = reflect(vec3(0., 0., -1.), normalize(n + vec3(0.35, -0.5, 0.0)));
    col = mix(vec3(0.40, 0.42, 0.46), vec3(0.09, 0.10, 0.12), smoothstep(0.0, 0.7, s)) * (0.45 + 0.5 * abs(n.z)) + room(r) * 0.4;
  }
  o = vec4(col, 1.0) * cover;
}`;

/** Parts that wrap around a limb and therefore have a back half. */
const TUBES = new Set([0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 22]);
const HELMET = 22;
/** How far the outline is rounded in the air; fingers would vanish. */
const ROUND: Record<number, number> = { 9: 1, 10: 1, 22: 4, 0: 6, 1: 6 };

export const createArmorPlates = (armor: TexImageSource, labels: Uint8Array, height: Uint8Array, W: number, H: number): ArmorPlates | null => {
  const canvas = document.createElement('canvas');
  canvas.width = TILE * COLS;
  canvas.height = TILE * ROWS;
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, depth: true, premultipliedAlpha: true });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, 'pos');
  gl.bindAttribLocation(program, 1, 'nrm');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('armorPlates', gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  const names = ['centre', 'tileAt', 'tileSize', 'turn', 'span', 'free', 'open', 'back', 'depth', 'midZ', 'side', 'size', 'box', 'layer', 'face', 'armor', 'mask'] as const;
  const u = Object.fromEntries(names.map(n => [n, gl.getUniformLocation(program, n)])) as Record<typeof names[number], WebGLUniformLocation | null>;

  const texture = () => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return t;
  };
  gl.activeTexture(gl.TEXTURE0);
  texture();
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, armor);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.uniform1i(u.armor, 0);
  gl.uniform1i(u.mask, 1);
  gl.uniform2f(u.size, W, H);
  gl.activeTexture(gl.TEXTURE1);

  // the relief is stored in whole units: smooth it before taking slopes from it
  const zAt = (x: number, y: number) => {
    let sum = 0, n = 0;
    for (let j = -4; j <= 4; j += 2) {
      for (let i = -4; i <= 4; i += 2) {
        const xx = x + i, yy = y + j;
        if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        const v = height[yy * W + xx];
        if (v) { sum += v; n++; }
      }
    }
    return n ? sum / n : 0;
  };

  const boxes = new Map<number, [number, number, number, number]>();
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (labels[i] === 255) continue;
      const b = boxes.get(labels[i]);
      if (!b) boxes.set(labels[i], [x, y, x, y]);
      else { if (x < b[0]) b[0] = x; if (x > b[2]) b[2] = x; b[3] = y; }
    }
  }

  const parts = new Map<number, Part>();
  boxes.forEach(([x0, y0, x1, y1], id) => {
    const PADDING = 6;
    const x = x0 - PADDING, y = y0 - PADDING, w = x1 - x0 + 1 + PADDING * 2, h = y1 - y0 + 1 + PADDING * 2;
    const own = (px: number, py: number) => {
      if (px < 0 || py < 0 || px >= W || py >= H) return false;
      const l = labels[py * W + px];
      return l === id;
    };
    // distance to the edge (two passes), up to 16 units
    const dist = new Float32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dist[j * w + i] = own(x + i, y + j) ? 99 : 0;
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const k = j * w + i;
      dist[k] = Math.min(dist[k], dist[k - 1] + 1, dist[k - w] + 1, dist[k - w - 1] + 1.4, dist[k - w + 1] + 1.4);
    }
    for (let j = h - 2; j > 0; j--) for (let i = w - 2; i > 0; i--) {
      const k = j * w + i;
      dist[k] = Math.min(dist[k], dist[k + 1] + 1, dist[k + w] + 1, dist[k + w + 1] + 1.4, dist[k + w - 1] + 1.4);
    }
    // a rounded copy of the outline: in the air a part has clean, machined edges
    let soft = new Float32Array(w * h);
    for (let k = 0; k < soft.length; k++) soft[k] = dist[k] > 0 ? 1 : 0;
    const R = ROUND[id] ?? 11;
    for (let pass = 0; pass < 2; pass++) {
      for (const [len, lines, step, jump] of [[w, h, 1, w], [h, w, w, 1]]) {
        const out = new Float32Array(w * h);
        for (let line = 0; line < lines; line++) {
          let sum = 0;
          const at = line * jump;
          for (let k = -R; k < len + R; k++) {
            if (k + R < len) sum += soft[at + (k + R) * step];
            if (k - R - 1 >= 0) sum -= soft[at + (k - R - 1) * step];
            if (k >= 0 && k < len) out[at + k * step] = sum / (2 * R + 1);
          }
        }
        soft = out;
      }
    }
    const data = new Uint8Array(w * h * 4);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const k = j * w + i;
      let c = 0;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (dist[k + b * w + a] > 0) c++;
      data[k * 4] = (c / 9) * 255;
      data[k * 4 + 1] = Math.min(255, (dist[k] / 16) * 255);
      data[k * 4 + 2] = soft[k] * 255;
      data[k * 4 + 3] = 255;
    }
    const mask = texture();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);

    const nx = Math.ceil(w / STEP) + 1, ny = Math.ceil(h / STEP) + 1;
    const vertices = new Float32Array(nx * ny * 6);
    const near = new Uint8Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const px = Math.round(x + i * STEP), py = Math.round(y + j * STEP);
      const s = 5;
      const gx = (zAt(px + s, py) - zAt(px - s, py)) / (2 * s), gy = (zAt(px, py + s) - zAt(px, py - s)) / (2 * s);
      const l = Math.hypot(gx, gy, 1);
      vertices.set([px, py, zAt(px, py), -gx / l, -gy / l, 1 / l], (j * nx + i) * 6);
      for (let b = -STEP; b <= STEP && !near[j * nx + i]; b += STEP) for (let a = -STEP; a <= STEP; a += STEP) if (own(px + a, py + b)) { near[j * nx + i] = 1; break; }
    }
    const index: number[] = [];
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1;
      if (near[a] || near[b] || near[c] || near[d]) index.push(a, b, c, b, d, c);
    }
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
    parts.set(id, { x, y, w, h, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, tube: TUBES.has(id), count: index.length, vao, mask });
  });

  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  gl.clearColor(0, 0, 0, 0);

  const span = (id: number) => { const p = parts.get(id)!; return Math.hypot(p.w, p.h) * 1.32; };
  const place = (slot: number, back: boolean) => {
    const n = slot * 2 + (back ? 1 : 0);
    return { col: n % COLS, row: Math.floor(n / COLS) };
  };
  return {
    canvas,
    span,
    part: id => parts.get(id)!,
    tile: (slot, back) => { const { col, row } = place(slot, back); return { sx: col * TILE, sy: row * TILE, size: TILE }; },
    render: (states) => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.disable(gl.SCISSOR_TEST);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.SCISSOR_TEST);
      gl.uniform2f(u.tileSize, 1 / COLS, 1 / ROWS);
      states.slice(0, MAX_FLYING).forEach((s, slot) => {
        const p = parts.get(s.part);
        if (!p) return;
        gl.bindVertexArray(p.vao);
        gl.bindTexture(gl.TEXTURE_2D, p.mask);
        gl.uniform2f(u.centre, p.cx, p.cy);
        gl.uniform4f(u.box, p.x, p.y, p.w, p.h);
        gl.uniform3f(u.turn, s.rx, s.ry, s.rz);
        gl.uniform1f(u.span, span(s.part));
        gl.uniform1f(u.free, s.free);
        gl.uniform1f(u.open, s.open);
        gl.uniform1f(u.midZ, p.tube ? 0 : 30 * s.free);
        gl.uniform1f(u.side, s.part % 2 ? 1 : -1);
        gl.uniform1f(u.face, s.part === HELMET ? 1 : 0);
        for (let half = 0; half < (p.tube ? 2 : 1); half++) {
          const { col, row } = place(slot, half === 1);
          gl.scissor(col * TILE, (ROWS - 1 - row) * TILE, TILE, TILE);
          gl.uniform2f(u.tileAt, ((col + 0.5) / COLS) * 2 - 1, 1 - ((row + 0.5) / ROWS) * 2);
          gl.uniform1f(u.back, half);
          for (let layer = 0; layer < LAYERS; layer++) {
            gl.uniform1f(u.layer, layer);
            gl.uniform1f(u.depth, (layer / (LAYERS - 1)) * THICK);
            gl.drawElements(gl.TRIANGLES, p.count, gl.UNSIGNED_SHORT, 0);
          }
        }
      });
    },
    dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
};
