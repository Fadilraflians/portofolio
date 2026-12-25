import React, { useEffect, useRef } from 'react';

/* Dust hanging in the lamp light behind him: brass for the suit, teal once the armour is on.
   Scrolling stirs it. Runs only while the hero is on screen. */
const HeroDust: React.FC<{ turn: React.MutableRefObject<number> }> = ({ turn }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let stir = 0;
    let before = turn.current;
    const size = () => { w = canvas.width = canvas.clientWidth; h = canvas.height = canvas.clientHeight; };
    size();
    const motes = Array.from({ length: w < 760 ? 34 : 80 }, () => {
      const near = Math.random() ** 3; // a few are close to the lens: larger and softer
      return { x: Math.random(), y: Math.random(), near, r: 0.7 + near * 5, a: 0.75 - near * 0.55, p: Math.random() * 6.28, s: 0.5 + Math.random() };
    });
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - last < 30 || document.hidden) return;
      const dt = Math.min(now - last, 60) / 1000;
      last = now;
      const t = turn.current;
      stir += ((t - before) * 60 - stir) * 0.08;
      before = t;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = `rgb(${Math.round(255 - 130 * t)}, ${Math.round(222 + 16 * t)}, ${Math.round(160 + 60 * t)})`;
      for (const m of motes) {
        m.x = (m.x + (Math.sin(now / 5200 + m.p) * 0.006 + stir * 0.12 * (0.4 + m.near)) * dt + 1) % 1;
        m.y = (m.y - (0.007 + 0.01 * m.near) * m.s * dt + 1) % 1;
        // brightest inside the pool of light around his head
        const dx = (m.x - 0.5) * 1.9;
        const dy = (m.y - 0.36) * 1.7;
        const lit = Math.max(0, 1 - Math.hypot(dx, dy));
        ctx.globalAlpha = m.a * lit * (0.65 + 0.35 * Math.sin(now / 900 * m.s + m.p));
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.r, 0, 6.283);
        ctx.fill();
      }
    };
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) raf = requestAnimationFrame(draw);
    });
    seen.observe(canvas);
    window.addEventListener('resize', size);
    return () => { cancelAnimationFrame(raf); seen.disconnect(); window.removeEventListener('resize', size); };
  }, [turn]);
  return <canvas ref={ref} className="hero-dust" aria-hidden="true" />;
};

export default HeroDust;
