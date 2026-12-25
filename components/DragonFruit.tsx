import React, { useId } from 'react';

export type Ripeness = 'raw' | 'half' | 'ripe';

const PALETTE: Record<Ripeness, { light: string; body: string; dark: string; scale: string; tip: string }> = {
  raw: { light: '#9ccb5c', body: '#5b9a3c', dark: '#235227', scale: '#6fae45', tip: '#c9ea8c' },
  half: { light: '#f2a27c', body: '#d3614f', dark: '#77283c', scale: '#c9784a', tip: '#a9cf66' },
  ripe: { light: '#ff8fbd', body: '#ec2f7b', dark: '#7d0c42', scale: '#e2387f', tip: '#a4dc6c' },
};

/* x, y, rotation, size. Top rows first, so each lower scale overlaps the one above. */
const SCALES: [number, number, number, number][] = [
  [62, 92, -30, 1], [100, 88, 0, 1.05], [138, 92, 30, 1],
  [38, 128, -44, 1], [80, 124, -11, 1.12], [120, 124, 11, 1.12], [162, 128, 44, 1],
  [50, 166, -30, 1.1], [100, 164, 0, 1.2], [150, 166, 30, 1.1],
  [74, 202, -17, 1.05], [126, 202, 17, 1.05],
];
const CROWN: [number, number, number, number][] = [
  [80, 54, -34, 1.05], [120, 54, 34, 1.05], [90, 50, -13, 1.3], [110, 50, 13, 1.3], [100, 52, 0, 1.1],
];
const LEAF = 'M0 6 C-13 -4 -13 -22 0 -46 C13 -22 13 -4 0 6Z';

const DragonFruit: React.FC<{ stage: Ripeness; className?: string }> = ({ stage, className }) => {
  const id = useId().replace(/:/g, '');
  const c = PALETTE[stage];
  const leaf = ([x, y, r, s]: [number, number, number, number], k: number) => (
    <path key={k} d={LEAF} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill={`url(#l${id})`} stroke={c.dark} strokeOpacity="0.35" strokeWidth="0.8" />
  );
  return (
    <svg viewBox="0 0 200 236" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`b${id}`} cx="0.36" cy="0.3" r="0.82">
          <stop offset="0" stopColor={c.light} />
          <stop offset="0.45" stopColor={c.body} />
          <stop offset="1" stopColor={c.dark} />
        </radialGradient>
        <linearGradient id={`l${id}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={c.scale} />
          <stop offset="0.55" stopColor={c.scale} />
          <stop offset="1" stopColor={c.tip} />
        </linearGradient>
        <radialGradient id={`s${id}`} cx="0.34" cy="0.28" r="0.9">
          <stop offset="0" stopColor="#fff" stopOpacity="0.3" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#1a0010" stopOpacity="0.55" />
        </radialGradient>
      </defs>
      {CROWN.map(leaf)}
      <path d="M100 42C146 42 172 84 172 132C172 188 140 226 100 226C60 226 28 188 28 132C28 84 54 42 100 42Z" fill={`url(#b${id})`} />
      {SCALES.map(leaf)}
      <path d="M100 42C146 42 172 84 172 132C172 188 140 226 100 226C60 226 28 188 28 132C28 84 54 42 100 42Z" fill={`url(#s${id})`} />
    </svg>
  );
};

/* ---------- fruit slices, drawn around 0,0 with radius 50 ---------- */
const ring = (n: number, r: number) =>
  Array.from({ length: n }, (_, k) => {
    const a = (k / n) * Math.PI * 2;
    return [Math.cos(a) * r, Math.sin(a) * r, (a * 180) / Math.PI] as const;
  });

export const OrangeSlice: React.FC = () => (
  <g>
    <circle r="50" fill="#e4570f" />
    <circle r="46" fill="#ffe9c4" />
    {ring(10, 0).map(([, , deg]) => (
      <path key={deg} d="M5 0 L40 -10.5 Q43.5 0 40 10.5 Z" transform={`rotate(${deg})`} fill="#ff8a1f" stroke="#ff8a1f" strokeWidth="2" strokeLinejoin="round" />
    ))}
  </g>
);
export const KiwiSlice: React.FC = () => (
  <g>
    <circle r="50" fill="#5b3d1e" />
    <circle r="47" fill="#7fb52f" />
    <circle r="30" fill="#a6d24a" />
    <ellipse rx="14" ry="12" fill="#f3f2d3" />
    {ring(22, 23).map(([x, y, deg]) => (
      <ellipse key={deg} rx="3.4" ry="1.4" fill="#1b1a10" transform={`translate(${x} ${y}) rotate(${deg})`} />
    ))}
  </g>
);
export const PitayaSlice: React.FC = () => (
  <g>
    <circle r="50" fill="#d81b68" />
    <circle r="43" fill="#fdf3f7" />
    {[...ring(20, 35), ...ring(15, 26), ...ring(10, 17), ...ring(5, 8)].map(([x, y, deg], k) => (
      <circle key={`${k}-${deg}`} cx={x + ((k * 7) % 5) - 2} cy={y + ((k * 11) % 5) - 2} r="1.35" fill="#1d1016" />
    ))}
  </g>
);

export default DragonFruit;
