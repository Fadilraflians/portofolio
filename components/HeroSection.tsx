import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Download,
  Github,
  Linkedin,
} from 'lucide-react';
import { FRAME_COUNT, startFramePlayer } from './heroFrames';
import './HeroSection.css';

const titles = [
  'Developer Operations',
  'AI Engineering',
  'Machine Learning',
  'Computer Vision',
  'Data Scientist',
];

/* The portrait is 96 photos of one turn and transformation, cut out of their
   backgrounds (person + effects only) and scrubbed by scroll position. */

/* Where the story changes, as a share of the scroll: formal suit, the particle
   transformation, then the armour. */
const PHASES = [
  { label: 'Formal', from: 0 },
  { label: 'Transformasi', from: 0.4 },
  { label: 'Armor', from: 0.6 },
];

const jakartaTime = () => new Intl.DateTimeFormat('id-ID', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
}).format(new Date());

const HeroSection: React.FC = () => {
  const [titleIndex, setTitleIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [ready, setReady] = useState(false);
  const [clock, setClock] = useState(jakartaTime);
  const [phase, setPhase] = useState(0);

  const trackRef = useRef<HTMLElement>(null);
  const figureRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const degreeRef = useRef<HTMLSpanElement>(null);
  const frameRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setClock(jakartaTime()), 20000);
    return () => window.clearInterval(timer);
  }, []);

  /* Scroll-scrubbed portrait (see heroFrames.ts). Per-frame HUD updates go
     straight to the DOM; React only hears about phase changes. */
  useEffect(() => {
    const track = trackRef.current;
    const figure = figureRef.current;
    const canvas = canvasRef.current;
    if (!track || !figure || !canvas) return undefined;
    let shownPhase = -1;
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
        const turn = progress.toFixed(3);
        if (turn !== lastTurn) { lastTurn = turn; track.style.setProperty('--turn', turn); }
        if (degreeRef.current) degreeRef.current.textContent = String(Math.round(progress * 360)).padStart(3, '0');
        if (frameRef.current) frameRef.current.textContent = String(Math.round(progress * (FRAME_COUNT - 1)) + 1).padStart(3, '0');
        if (barRef.current) barRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
        const next = PHASES.reduce((found, item, index) => (progress >= item.from ? index : found), 0);
        if (next !== shownPhase) { shownPhase = next; setPhase(next); }
      },
    });
  }, []);

  useEffect(() => {
    const currentTitle = titles[titleIndex];
    let timer: ReturnType<typeof setTimeout>;

    if (!isDeleting && displayText === currentTitle) {
      timer = setTimeout(() => setIsDeleting(true), 1900);
    } else if (isDeleting && displayText.length === 0) {
      timer = setTimeout(() => {
        setIsDeleting(false);
        setTitleIndex((index) => (index + 1) % titles.length);
      }, 300);
    } else {
      timer = setTimeout(() => {
        setDisplayText((text) => (
          isDeleting ? text.slice(0, -1) : currentTitle.slice(0, text.length + 1)
        ));
      }, isDeleting ? 48 : 90);
    }

    return () => clearTimeout(timer);
  }, [displayText, isDeleting, titleIndex]);

  const scrollToContact = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="hero" ref={trackRef} className="hero-track">
      <div className="hero-screen">
        {/* ---------- Backdrop ---------- */}
        <div className="hero-backdrop" aria-hidden="true">
          <div className="hero-spotlight" />
          <div className="hero-guides"><i /><i /><i /><i /></div>
          <div className="hero-mega">RAFLIANSYAH</div>
          <div className="hero-aura" />
          <div className="hero-floor-glow" />
          <div className="hero-grain" />
        </div>

        {/* ---------- Figure: person and effects, no background ---------- */}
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
        <div className="hero-vignette" aria-hidden="true" />

        {/* ---------- Frame corners ---------- */}
        <div className="hero-corners" aria-hidden="true"><i /><i /><i /><i /></div>

        {/* ---------- Top meta row ---------- */}
        <div className="hero-meta hero-reveal" style={{ '--d': '0.15s' } as React.CSSProperties}>
          <span className="hero-availability">
            <span className="hero-availability-dot"><i /></span>
            Terbuka untuk peluang baru
          </span>
          <span className="hero-clock">
            <span>JAKARTA, ID</span>
            <i />
            <span>{clock} WIB</span>
          </span>
        </div>

        {/* ---------- Copy ---------- */}
        <div className="hero-copy">
          <p className="hero-eyebrow hero-reveal" style={{ '--d': '0.25s' } as React.CSSProperties}>
            <span>(01)</span> Portofolio Digital
          </p>
          <h1 className="hero-name hero-reveal" style={{ '--d': '0.35s' } as React.CSSProperties}>
            <span className="hero-name-first">Fadil</span>
            <span className="hero-name-last">Rafliansyah</span>
          </h1>
          <div className="hero-role hero-reveal" style={{ '--d': '0.48s' } as React.CSSProperties} aria-label="Developer operations, AI engineering, machine learning, computer vision, dan data science">
            <span className="hero-role-line" />
            <span>{displayText}</span>
            <span className="hero-caret" aria-hidden="true" />
          </div>
          <p className="hero-intro hero-reveal" style={{ '--d': '0.58s' } as React.CSSProperties}>
            Lulusan Informatika Telkom University, kini berkarya di <strong>IT &amp; Digital Operations BNI</strong>.
            Membangun solusi cerdas lewat DevOps, AI engineering, machine learning, computer vision, dan data science.
          </p>
          <div className="hero-actions hero-reveal" style={{ '--d': '0.68s' } as React.CSSProperties}>
            <a href="#contact" onClick={scrollToContact} className="hero-button hero-button-primary">
              Hubungi Saya
              <span className="hero-button-icon"><ArrowUpRight aria-hidden="true" /></span>
            </a>
            <a href="/resume.pdf" download="CV Fadil Rafliansyah.pdf" className="hero-button hero-button-ghost">
              <Download aria-hidden="true" /> Unduh CV
            </a>
          </div>
        </div>

        {/* ---------- Highlights ---------- */}
        <aside className="hero-side hero-reveal" style={{ '--d': '0.6s' } as React.CSSProperties} aria-label="Ringkasan profil">
          <div className="hero-stat">
            <strong>3.66</strong>
            <span>IPK &middot; Cum Laude<small>skala 4.00</small></span>
          </div>
          <ul className="hero-facts">
            <li><span>Pendidikan</span><b>Telkom University</b></li>
            <li><span>Saat ini</span><b>BNI &middot; IT &amp; Digital Ops</b></li>
            <li><span>Fokus</span><b>DevOps &middot; AI Engineering &middot; Data</b></li>
          </ul>
          <div className="hero-socials">
            <a href="https://github.com/fadilrafliansyah" target="_blank" rel="noopener noreferrer" aria-label="GitHub Fadil Rafliansyah">
              <Github aria-hidden="true" />
            </a>
            <a href="https://linkedin.com/in/fadilrafliansyah" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn Fadil Rafliansyah">
              <Linkedin aria-hidden="true" />
            </a>
            <span>Temukan saya</span>
          </div>
        </aside>

        {/* ---------- Side rails ---------- */}
        <div className="hero-rail hero-rail-left" aria-hidden="true">
          <span>SCROLL UNTUK BERTRANSFORMASI</span><i />
        </div>
        <div className="hero-rail hero-rail-right" aria-hidden="true">
          <i /><span>FRAME <b ref={frameRef}>001</b> / {String(FRAME_COUNT).padStart(3, '0')}</span>
        </div>

        {/* ---------- Transformation HUD ---------- */}
        <div className="hero-hud" aria-hidden="true">
          <div className="hero-hud-phases">
            {PHASES.map((item, index) => (
              <span key={item.label} className={index === phase ? 'is-active' : index < phase ? 'is-done' : ''}>
                <i>{String(index + 1).padStart(2, '0')}</i>{item.label}
              </span>
            ))}
          </div>
          <div className="hero-hud-track">
            <span className="hero-hud-bar"><i ref={barRef} /></span>
            <span className="hero-hud-degree"><span ref={degreeRef}>000</span>&deg;</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
