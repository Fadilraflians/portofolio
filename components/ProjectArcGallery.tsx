import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, Github, MoveHorizontal } from 'lucide-react';
import type { Project } from '../types';
import './ProjectArcGallery.css';

interface ProjectArcGalleryProps {
  projects: Project[];
  onOpenDetail: (project: Project) => void;
}

interface DragGesture {
  active: boolean;
  startX: number;
  lastX: number;
  lastTime: number;
  velocity: number;
  moved: boolean;
}

const modulo = (value: number, length: number) => ((value % length) + length) % length;

const ProjectArcGallery: React.FC<ProjectArcGalleryProps> = ({ projects, onOpenDetail }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [stepWidth, setStepWidth] = useState(360);
  const viewportRef = useRef<HTMLDivElement>(null);
  const gestureRef = useRef<DragGesture>({
    active: false,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    moved: false,
  });
  const suppressClickRef = useRef(false);
  const wheelAccumulatorRef = useRef(0);
  const wheelTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const measure = () => {
      const width = viewportRef.current?.clientWidth ?? window.innerWidth;
      setStepWidth(width < 760 ? Math.max(190, width * 0.68) : width * 0.30);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  useEffect(() => () => {
    if (wheelTimerRef.current !== null) window.clearTimeout(wheelTimerRef.current);
  }, []);

  if (projects.length === 0) return null;

  const activeProject = projects[activeIndex % projects.length];
  const changeProject = (direction: number) => {
    setActiveIndex((index) => modulo(index + direction, projects.length));
  };

  const startDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const now = performance.now();
    gestureRef.current = {
      active: true,
      startX: event.clientX,
      lastX: event.clientX,
      lastTime: now,
      velocity: 0,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
  };

  const moveDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const gesture = gestureRef.current;
    if (!gesture.active) return;
    const now = performance.now();
    const elapsed = Math.max(1, now - gesture.lastTime);
    gesture.velocity = (event.clientX - gesture.lastX) / elapsed;
    gesture.lastX = event.clientX;
    gesture.lastTime = now;
    const distance = event.clientX - gesture.startX;
    if (Math.abs(distance) > 5) gesture.moved = true;
    setDragOffset(distance / stepWidth);
  };

  const endDrag = () => {
    const gesture = gestureRef.current;
    if (!gesture.active) return;
    gesture.active = false;
    setIsDragging(false);
    setDragOffset(0);

    if (gesture.moved) {
      suppressClickRef.current = true;
      window.setTimeout(() => { suppressClickRef.current = false; }, 0);
      const totalDistance = gesture.lastX - gesture.startX;
      const projectedDistance = totalDistance + gesture.velocity * 180;
      const steps = Math.round(-projectedDistance / stepWidth);
      if (steps !== 0) setActiveIndex((index) => modulo(index + steps, projects.length));
    }
  };

  const handleKeyboard = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      changeProject(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      changeProject(1);
    }
  };

  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    const horizontalDelta = Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ? event.deltaX
      : event.shiftKey ? event.deltaY : 0;
    if (!horizontalDelta) return;

    event.preventDefault();
    wheelAccumulatorRef.current += horizontalDelta;
    if (wheelTimerRef.current !== null) window.clearTimeout(wheelTimerRef.current);
    wheelTimerRef.current = window.setTimeout(() => {
      const distance = wheelAccumulatorRef.current;
      wheelAccumulatorRef.current = 0;
      wheelTimerRef.current = null;
      const steps = Math.max(1, Math.round(Math.abs(distance) / stepWidth));
      setActiveIndex((index) => modulo(index + Math.sign(distance) * steps, projects.length));
    }, 90);
  };

  return (
    <div className="project-arc-gallery">
      <div
        ref={viewportRef}
        className={`project-arc-viewport${isDragging ? ' is-dragging' : ''}`}
        role="region"
        aria-label="Galeri proyek. Geser, gunakan trackpad horizontal, atau Shift dan scroll untuk memilih proyek."
        tabIndex={0}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onWheel={handleWheel}
        onKeyDown={handleKeyboard}
      >
        <div className="project-arc-light" aria-hidden="true" />
        <div className="project-arc-floor" aria-hidden="true" />

        {projects.map((project, index) => {
          let offset = index - activeIndex;
          if (offset > projects.length / 2) offset -= projects.length;
          if (offset < -projects.length / 2) offset += projects.length;
          offset += dragOffset;

          const distance = Math.abs(offset);
          const scale = Math.max(0.7, 1 - distance * 0.115);
          const opacity = Math.max(0, 1 - distance * 0.24);

          return (
            <button
              key={project.title}
              type="button"
              className="project-arc-card"
              aria-label={`Pilih proyek ${project.title}`}
              aria-current={index === activeIndex ? 'true' : undefined}
              onClick={() => {
                if (suppressClickRef.current) return;
                setActiveIndex(index);
              }}
              style={{
                left: `calc(50% + ${offset * stepWidth}px)`,
                zIndex: Math.round(100 - distance * 12),
                opacity,
                visibility: distance > 3 ? 'hidden' : 'visible',
                pointerEvents: distance > 2.6 ? 'none' : 'auto',
                transform: `translate(-50%, -50%) perspective(1100px) rotateY(${-offset * 10}deg) rotateZ(${offset * 3.4}deg) translateZ(${-distance * 72}px) scale(${scale})`,
                filter: `brightness(${Math.max(0.52, 1 - distance * 0.17)})`,
              }}
            >
              <img
                src={project.imageUrl}
                alt=""
                draggable={false}
                onError={(event) => { event.currentTarget.src = '/spacio.png'; }}
              />
              <span className="project-arc-card-shade" />
              <span className="project-arc-card-frame" aria-hidden="true"><i /><i /><i /><i /></span>
              <span className="project-arc-card-sheen" aria-hidden="true" />
              <span className="project-arc-card-top">
                <span>{project.tags[0] ?? 'Project'}</span>
                <span>{String(index + 1).padStart(2, '0')}</span>
              </span>
              <span className="project-arc-card-bottom">
                <span className="project-arc-card-index">PROJECT / {String(index + 1).padStart(2, '0')}</span>
                <strong>{project.title}</strong>
                {project.date && <span className="project-arc-card-date">{project.date}</span>}
                <span className="project-arc-card-chips">
                  {project.tags.slice(1, 4).map((tag) => <span key={tag}>{tag}</span>)}
                </span>
              </span>
            </button>
          );
        })}

        <div className="project-arc-orbit" aria-hidden="true" />
        <div className="project-arc-hint" aria-hidden="true">
          <MoveHorizontal />
          <span>DRAG / SCROLL TO EXPLORE</span>
        </div>
      </div>

      <div className="project-arc-caption" aria-live="polite">
        <button
          type="button"
          className="project-arc-arrow"
          aria-label="Proyek sebelumnya"
          onClick={() => changeProject(-1)}
        >
          <ArrowLeft />
        </button>

        <div className="project-arc-project-info">
          <div className="project-arc-kicker">PROJECT {String(activeIndex + 1).padStart(2, '0')} <i /> {String(projects.length).padStart(2, '0')}</div>
          <h3>{activeProject.title}</h3>
          <p>{activeProject.subtitle || activeProject.tags.slice(0, 3).join(' / ')}</p>
          {activeProject.date && (
            <span className="project-arc-date-line">{activeProject.date} / {activeProject.tags.slice(0, 2).join(' / ')}</span>
          )}
          <div className="project-arc-actions">
            {activeProject.sourceUrl && (
              <a
                href={activeProject.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                onPointerDown={(event) => event.stopPropagation()}
              >
                <Github /> Repository
              </a>
            )}
            <button type="button" onClick={() => onOpenDetail(activeProject)}>
              Detail Project <span className="project-arc-btn-icon"><ExternalLink /></span>
            </button>
          </div>
          <div className="project-arc-dots" role="group" aria-label="Pilih proyek">
            {projects.map((project, index) => (
              <button
                key={project.title}
                type="button"
                className={index === activeIndex ? 'is-active' : ''}
                aria-label={`Proyek ${index + 1}: ${project.title}`}
                aria-current={index === activeIndex ? 'true' : undefined}
                onClick={() => setActiveIndex(index)}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          className="project-arc-arrow"
          aria-label="Proyek berikutnya"
          onClick={() => changeProject(1)}
        >
          <ArrowRight />
        </button>
      </div>
    </div>
  );
};

export default ProjectArcGallery;
