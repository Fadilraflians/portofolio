import React, { useEffect, useRef, useState } from 'react';
import { startFramePlayer } from './heroFrames';
import HeroDust from './HeroDust';
import './HeroSection.css';

/* The portrait is 96 photos of one turn and transformation, cut out of their
   backgrounds (person + effects only) and scrubbed by scroll position. */

/* What he builds with, one at a time. */
const CRAFTS = ['AI Engineering', 'Computer Vision', 'Machine Learning', 'DevOps', 'Data Science'];
const Craft: React.FC = () => {
  const [n, setN] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => { if (!document.hidden && window.scrollY < window.innerHeight * 3) setN((v) => v + 1); }, 3600);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <span key={n} className="hero-craft" aria-hidden="true">
      {n > 0 && <span className="is-old">{CRAFTS[(n - 1) % CRAFTS.length]}</span>}
      <span>{CRAFTS[n % CRAFTS.length]}</span>
    </span>
  );
};

const delay = (s: number) => ({ '--d': `${s}s` } as React.CSSProperties);

const HeroSection: React.FC = () => {
  const [ready, setReady] = useState(false);

  const trackRef = useRef<HTMLElement>(null);
  const figureRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const turnRef = useRef(0);

  /* Scroll-scrubbed portrait (see heroFrames.ts). Per-frame updates go straight
     to the DOM. */
  useEffect(() => {
    const track = trackRef.current;
    const figure = figureRef.current;
    const canvas = canvasRef.current;
    if (!track || !figure || !canvas) return undefined;
    let lastTurn = '';
    return startFramePlayer({
      track,
      canvas,
      figure,
      onReady: () => {
        setReady(true);
        // The loading screen (index.html) waits for the portrait's first frame.
        (window as Window & { __heroFirstFrame?: boolean }).__heroFirstFrame = true;
        window.dispatchEvent(new Event('hero:first-frame'));
      },
      onFrame: (progress) => {
        turnRef.current = progress;
        const turn = progress.toFixed(3);
        if (turn !== lastTurn) { lastTurn = turn; track.style.setProperty('--turn', turn); }
      },
    });
  }, []);

  /* The lamp follows the pointer, a little behind it: across the wall and over the letters. */
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return undefined;
    const name = track.querySelector<HTMLElement>('.hero-word');
    let raf = 0;
    let x = 0.5;
    let y = 0.36;
    let tx = x;
    let ty = y;
    const step = () => {
      x += (tx - x) * 0.09;
      y += (ty - y) * 0.09;
      track.style.setProperty('--lx', (x - 0.5).toFixed(4));
      track.style.setProperty('--ly', (y - 0.36).toFixed(4));
      if (name) {
        const box = name.getBoundingClientRect();
        name.style.setProperty('--nx', `${(x * window.innerWidth - box.left).toFixed(1)}px`);
        name.style.setProperty('--ny', `${(y * window.innerHeight - box.top).toFixed(1)}px`);
      }
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.0008 ? requestAnimationFrame(step) : 0;
    };
    const move = (event: PointerEvent) => {
      tx = event.clientX / window.innerWidth;
      ty = event.clientY / window.innerHeight;
      if (!raf) raf = requestAnimationFrame(step);
    };
    track.addEventListener('pointermove', move, { passive: true });
    return () => { track.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);

  const scrollToContact = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="hero" ref={trackRef} className="hero-track">
      <div className="hero-screen">
        {/* A fluted wall and one lamp: green for the suit, colder once the armour arrives. */}
        <div className="hero-lamp" aria-hidden="true">
          <div className="hero-light hero-light-warm" />
          <div className="hero-light hero-light-cool" />
        </div>
        <div className="hero-wall" aria-hidden="true" />
        <HeroDust turn={turnRef} />

        <div className="hero-figure-wrap">
          <div ref={figureRef} className={`hero-figure${ready ? ' is-ready' : ''}`}>
            <canvas
              ref={canvasRef}
              className="hero-canvas"
              role="img"
              aria-label="Fadil Rafliansyah berputar dan bertransformasi mengikuti scroll"
            />
          </div>
        </div>
        <div className="hero-floor" aria-hidden="true" />

        {/* Set like a magazine cover: two cover lines beside him, the name across his chest, small print below. */}
        <p className="hero-side is-left" style={delay(0.9)}>
          <strong>Membangun solusi<br />cerdas lewat</strong>
          <Craft />
          <span className="sr-only">AI engineering, computer vision, machine learning, DevOps, dan data science.</span>
        </p>
        <p className="hero-side is-right" style={delay(1.05)}>
          <em><span>Cum Laude</span></em>
          <span>Lulusan Informatika<br />Telkom University</span>
        </p>
        <div className="hero-cover">
          {/* the letters turn to armour with him: a line of light crosses them as he turns */}
          <h1 className="hero-name" style={delay(0.35)}>
            <span className="hero-word">
              <span className="hero-suit">Fadil <em>Rafliansyah</em></span>
              <span className="hero-armour" aria-hidden="true">Fadil <em>Rafliansyah</em></span>
              <i aria-hidden="true" />
            </span>
          </h1>
          {/* a jewelled rule: a fine scale lights up from the stone outwards as he turns */}
          <div className="hero-rule hero-reveal" style={delay(0.6)} aria-hidden="true"><i /><b /><b /></div>
          <div className="hero-row hero-reveal" style={delay(0.7)}>
            <p className="hero-now">Kini berkarya di <em>IT &amp; Digital Operations</em> BNI</p>
            {/* where there is no room beside him (phones), the sentence sits down here instead */}
            <p className="hero-lead">
              Membangun solusi cerdas lewat <Craft />
              <span className="sr-only">AI engineering, computer vision, machine learning, DevOps, dan data science.</span>
            </p>
            <div className="hero-actions">
              <a href="/resume.pdf" download="CV Fadil Rafliansyah.pdf" className="hero-second">Unduh CV</a>
              <a href="#contact" onClick={scrollToContact} className="hero-primary">Hubungi Saya</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
