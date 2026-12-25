import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import type { Project } from '../types';
import type { BrandSlug } from './brandIcons';
import { BrandLogo } from './LogoLoop';
import './ProjectDetailModal.css';

interface ProjectDetailModalProps {
  project: Project | null;
  onClose: () => void;
}

const LOGOS: Record<string, BrandSlug> = {
  'Next.js': 'nextdotjs', React: 'react', TypeScript: 'typescript', 'Three.js': 'threedotjs',
  Python: 'python', FastAPI: 'fastapi', MySQL: 'mysql',
};
/* Tags that only name the kind of project; the layers show what it is made of. */
const KINDS = ['Web Application', 'Game Development', 'Mobile App'];

const AREA = 118000; // every picture gets the same surface, whatever its shape

/* The project, taken apart: its real screen on top, one plate per technology or part underneath.
   Dragging or moving the pointer turns the stack; the button lays it flat to look at the picture. */
const Exploded: React.FC<{ project: Project }> = ({ project }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [flat, setFlat] = useState(false);
  const [lit, setLit] = useState(-1);
  const ratio = project.ratio ?? 1.5;
  const parts = project.tags.filter((tag) => !KINDS.includes(tag)).slice(0, 5);

  useEffect(() => {
    const t = window.setTimeout(() => setOpen(true), 420); // first whole, then it comes apart
    return () => window.clearTimeout(t);
  }, []);

  const onPointerMove = (event: React.PointerEvent) => {
    const stage = stageRef.current;
    if (!stage || event.pointerType !== 'mouse') return;
    const box = stage.getBoundingClientRect();
    stage.style.setProperty('--rx', ((event.clientY - box.top) / box.height - 0.5).toFixed(3));
    stage.style.setProperty('--ry', ((event.clientX - box.left) / box.width - 0.5).toFixed(3));
  };
  const rest = () => {
    stageRef.current?.style.setProperty('--rx', '0');
    stageRef.current?.style.setProperty('--ry', '0');
  };

  return (
    <div
      ref={stageRef}
      className={`pd-stage${open ? ' is-open' : ''}${flat ? ' is-flat' : ''}`}
      style={{
        '--w': Math.round(Math.sqrt(AREA * ratio)), '--h': Math.round(Math.sqrt(AREA / ratio)), '--n': parts.length,
      } as React.CSSProperties}
      onPointerMove={onPointerMove}
      onPointerLeave={rest}
    >
      <div className="pd-stack">
        {parts.map((part, i) => (
          <div
            key={part}
            className={`pd-plate${lit === i ? ' is-lit' : ''}`}
            style={{ '--k': parts.length - i } as React.CSSProperties}
            aria-hidden="true"
          >
            <span>{LOGOS[part] && <BrandLogo slug={LOGOS[part]} />}{part}</span>
          </div>
        ))}
        <div className="pd-plate pd-screen" style={{ '--k': 0 } as React.CSSProperties}>
          <img src={project.imageUrl} alt={`Tampilan ${project.title}`} draggable={false} />
        </div>
      </div>
      <ul className="pd-parts">
        {parts.map((part, i) => (
          <li key={part} onPointerEnter={() => setLit(i)} onPointerLeave={() => setLit(-1)} className={lit === i ? 'is-lit' : ''}>{part}</li>
        ))}
      </ul>
      <button type="button" className="pd-flat" onClick={() => setFlat((v) => !v)} aria-pressed={flat}>
        {flat ? 'Lihat lapisannya' : 'Lihat gambarnya'}
      </button>
    </div>
  );
};

const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({ project, onClose }) => {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!project) return undefined;
    const before = document.activeElement as HTMLElement | null;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab') return;
      // keep the focus inside the dialog
      const items = panelRef.current?.querySelectorAll<HTMLElement>('a[href], button');
      if (!items?.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      before?.focus?.({ preventScroll: true });
    };
  }, [project, onClose]);

  if (!project) return null;

  return createPortal(
    <div className="pd-back" onClick={onClose}>
      <div
        ref={panelRef}
        className="pd"
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
        onClick={(event) => event.stopPropagation()}
      >
        <button ref={closeRef} type="button" className="pd-close" onClick={onClose} aria-label="Tutup detail proyek"><X aria-hidden="true" /></button>
        <Exploded key={project.title} project={project} />
        <div className="pd-text">
          <h2>{project.title}</h2>
          {project.subtitle && <p className="pd-sub">{project.subtitle}{project.date ? `, ${project.date}` : ''}</p>}
          <p className="pd-about">{project.fullDescription || project.description}</p>
          {project.keyHighlights && project.keyHighlights.length > 0 && (
            <ul className="pd-points">
              {project.keyHighlights.map((point) => <li key={point}>{point}</li>)}
            </ul>
          )}
          <div className="pd-links">
            {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="is-main">Buka situsnya</a>}
            {project.sourceUrl && <a href={project.sourceUrl} target="_blank" rel="noopener noreferrer" className={project.liveUrl ? '' : 'is-main'}>Lihat kode di GitHub</a>}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default ProjectDetailModal;
