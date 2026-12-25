import React, { useEffect, useRef } from 'react';

/** Cursor spotlight (the thread in the header shows the reading progress). */
const EffectsLayer: React.FC = () => {
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    let gx = window.innerWidth / 2;
    let gy = window.innerHeight / 3;
    let tx = gx;
    let ty = gy;

    const tick = () => {
      raf = 0;
      gx += (tx - gx) * 0.12;
      gy += (ty - gy) * 0.12;
      if (glowRef.current) glowRef.current.style.transform = `translate3d(${gx - 300}px, ${gy - 300}px, 0)`;
      // sleep once the glow has caught up with the cursor
      if (Math.abs(tx - gx) + Math.abs(ty - gy) > 0.3) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      wake();
    };
    // Endless CSS animations keep costing style and paint time off screen: pause them there.
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle('fx-paused', !e.isIntersecting));
    }, { rootMargin: '120px' });
    document.querySelectorAll('main section, footer').forEach((el) => io.observe(el));

    window.addEventListener('pointermove', onMove, { passive: true });
    wake();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <>
      {/* Cursor spotlight */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[1] w-[600px] h-[600px] rounded-full pointer-events-none hidden md:block"
        style={{ background: 'radial-gradient(circle, rgba(255,226,168,0.06) 0%, rgba(111,220,196,0.03) 35%, transparent 65%)' }}
      />

    </>
  );
};

export default EffectsLayer;
