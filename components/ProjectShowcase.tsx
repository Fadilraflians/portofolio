import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from 'lucide-react';
import type { Project } from '../types';
import './ProjectShowcase.css';

interface ProjectShowcaseProps {
  projects: Project[];
  onOpenDetail: (project: Project) => void;
}

const mod = (value: number, length: number) => ((value % length) + length) % length;
/* "SPACIO – Smart Meeting Room Booking System" reads better as a name plus a line below it. */
const nameOf = (project: Project) => project.title.split(' – ')[0];

/* A curved wall of work: identical wide frames hang on the inside of a large cylinder, so the
   neighbours turn towards the visitor. Each picture says which part of it matters (`focus`). */
const RATIO = 1.6;
const ProjectShowcase: React.FC<ProjectShowcaseProps> = ({ projects, onOpenDetail }) => {
  const [active, setActive] = useState(0);
  const [drag, setDrag] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [view, setView] = useState({ w: 1280, h: 480 });
  const wallRef = useRef<HTMLDivElement>(null);
  const gesture = useRef({ down: false, id: 0, startX: 0, lastX: 0, lastT: 0, v: 0, moved: false });
  const suppressClick = useRef(false);

  const n = projects.length;

  useEffect(() => {
    const wall = wallRef.current;
    if (!wall) return undefined;
    const measure = () => setView({ w: wall.clientWidth, h: wall.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wall);
    return () => ro.disconnect();
  }, []);

  /* Trackpad swipes and Shift + wheel. Native listener: React's wheel handler cannot preventDefault. */
  useEffect(() => {
    const wall = wallRef.current;
    if (!wall || n < 2) return undefined;
    let sum = 0;
    let lockedUntil = 0;
    const onWheel = (event: WheelEvent) => {
      const dx = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.shiftKey ? event.deltaY : 0;
      if (!dx) return;
      event.preventDefault();
      if (event.timeStamp < lockedUntil) return;
      sum += dx;
      if (Math.abs(sum) < 60) return;
      setActive((i) => mod(i + Math.sign(sum), n));
      sum = 0;
      lockedUntil = event.timeStamp + 420;
    };
    wall.addEventListener('wheel', onWheel, { passive: false });
    return () => wall.removeEventListener('wheel', onWheel);
  }, [n]);

  /* size of every frame, then its place along the wall measured from the active one */
  const layout = useMemo(() => {
    const small = view.w < 760;
    const maxH = view.h * 0.86;
    const maxW = small ? view.w * 0.86 : Math.min(view.w * 0.54, 880);
    const gap = small ? 18 : 40;
    const width = Math.min(maxW, maxH * RATIO);
    const box = { width, height: width / RATIO };
    const x = new Array<number>(n).fill(0);
    [1, -1].forEach((dir) => {
      const count = dir === 1 ? Math.floor(n / 2) : Math.floor((n - 1) / 2);
      for (let j = 1; j <= count; j += 1) {
        const prev = mod(active + dir * (j - 1), n);
        const cur = mod(active + dir * j, n);
        x[cur] = x[prev] + dir * (box.width + gap);
      }
    });
    return { box, x, radius: Math.max(1100, view.w * 1.05) };
  }, [projects, n, active, view]);

  if (n === 0) return null;
  const current = projects[active];
  const go = (dir: number) => setActive((i) => mod(i + dir, n));

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || n < 2) return;
    gesture.current = { down: true, id: event.pointerId, startX: event.clientX, lastX: event.clientX, lastT: event.timeStamp, v: 0, moved: false };
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g.down) return;
    const distance = event.clientX - g.startX;
    if (!g.moved) {
      if (Math.abs(distance) < 6) return;
      // capture only once it is really a drag, so plain clicks still reach the pictures
      g.moved = true;
      event.currentTarget.setPointerCapture(g.id);
      setDragging(true);
    }
    g.v = (event.clientX - g.lastX) / Math.max(1, event.timeStamp - g.lastT);
    g.lastX = event.clientX;
    g.lastT = event.timeStamp;
    setDrag(distance);
  };
  const onPointerEnd = () => {
    const g = gesture.current;
    if (!g.down) return;
    g.down = false;
    if (!g.moved) return;
    suppressClick.current = true;
    window.setTimeout(() => { suppressClick.current = false; }, 0);
    const travel = g.lastX - g.startX + g.v * 180;
    let nearest = active;
    layout.x.forEach((x, i) => {
      if (Math.abs(x + travel) < Math.abs(layout.x[nearest] + travel)) nearest = i;
    });
    setDragging(false);
    setDrag(0);
    setActive(nearest);
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    go(event.key === 'ArrowLeft' ? -1 : 1);
  };

  return (
    <div className="ps" style={{ '--tone': current.tone ?? '#22d3ee' } as React.CSSProperties} onKeyDown={onKeyDown}>
      <div className="ps-light" aria-hidden="true" />

      <div
        ref={wallRef}
        className={`ps-wall${dragging ? ' is-dragging' : ''}`}
        role="group"
        aria-label="Galeri proyek"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
      >
        {projects.map((project, i) => {
          const angle = Math.max(-1.35, Math.min(1.35, (layout.x[i] + drag) / layout.radius));
          const { width, height } = layout.box;
          const isActive = i === active;
          const far = Math.abs(angle) > 1.05;
          return (
            <button
              key={project.title}
              type="button"
              className={`ps-frame${isActive ? ' is-active' : ''}`}
              tabIndex={isActive ? 0 : -1}
              aria-label={isActive ? `Buka detail ${project.title}` : `Pilih ${project.title}`}
              onClick={() => {
                if (suppressClick.current) return;
                if (isActive) onOpenDetail(project);
                else setActive(i);
              }}
              style={{
                width,
                height,
                marginLeft: -width / 2,
                marginTop: -height / 2,
                transform: `translate3d(${(Math.sin(angle) * layout.radius).toFixed(1)}px, 0, ${((1 - Math.cos(angle)) * layout.radius * 0.8).toFixed(1)}px) rotateY(${(-angle * 57.3).toFixed(2)}deg)`,
                opacity: far ? 0 : 1,
                pointerEvents: far ? 'none' : 'auto',
                '--dim': Math.min(0.72, Math.abs(angle) * 1.7).toFixed(3),
              } as React.CSSProperties}
            >
              <span className="ps-pic">
                <img src={project.imageUrl} alt="" draggable={false} style={{ objectPosition: project.focus }} onError={(event) => { event.currentTarget.src = '/spacio.png'; }} />
              </span>
              {isActive && <span className="ps-open">Lihat detail <ArrowUpRight /></span>}
            </button>
          );
        })}
      </div>

      {n > 1 && (
        <div className="ps-nav">
          <button type="button" className="ps-arrow" aria-label="Proyek sebelumnya" onClick={() => go(-1)}><ArrowLeft /></button>
          <div className="ps-strip" role="group" aria-label="Pilih proyek">
            {projects.map((project, i) => (
              <button
                key={project.title}
                type="button"
                className={i === active ? 'is-active' : ''}
                aria-label={project.title}
                aria-current={i === active ? 'true' : undefined}
                title={nameOf(project)}
                onClick={() => setActive(i)}
              >
                <img src={project.imageUrl} alt="" loading="lazy" draggable={false} />
              </button>
            ))}
          </div>
          <button type="button" className="ps-arrow" aria-label="Proyek berikutnya" onClick={() => go(1)}><ArrowRight /></button>
        </div>
      )}

      <div className="ps-info">
        <div key={current.title} className="ps-name" aria-live="polite">
          <h3 aria-label={nameOf(current)} style={{ '--n': nameOf(current).length } as React.CSSProperties}>
            {nameOf(current).split(' ').map((word, k) => (
              <span key={`${word}-${k}`}><span style={{ animationDelay: `${k * 60}ms` }}>{word}</span></span>
            ))}
          </h3>
          <p>{current.subtitle}</p>
        </div>
        <div key={`${current.title}-text`} className="ps-text">
          <p>{current.description}</p>
          <div className="ps-actions">
            <button type="button" className="ps-main" onClick={() => onOpenDetail(current)}>Lihat detail <ArrowUpRight /></button>
            {current.liveUrl && <a href={current.liveUrl} target="_blank" rel="noopener noreferrer">Buka demo <ArrowUpRight /></a>}
            {current.sourceUrl && <a href={current.sourceUrl} target="_blank" rel="noopener noreferrer"><Github /> Repository</a>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectShowcase;
