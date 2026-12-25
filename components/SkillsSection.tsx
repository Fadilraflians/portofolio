import React, { useEffect, useRef, useState } from 'react';
import LogoLoop from './LogoLoop';
import { AgentDemo, CanvasDemo, NetworkDemo, QueryDemo, TerminalDemo, VisionDemo } from './SkillDemos';
import './SectionHead.css';
import './SkillsSection.css';

interface Discipline {
  id: string;
  name: string;
  text: string;
  tools: string[];
  Demo: React.FC<{ run: boolean }>;
}

const DISCIPLINES: Discipline[] = [
  {
    id: 'cv',
    name: 'Computer Vision',
    text: 'Mengajari mesin melihat: klasifikasi citra untuk masalah nyata, seperti tingkat kematangan buah naga.',
    tools: ['Image Classification', 'VGG16', 'MobileNetV2', 'EfficientNetV2-S', 'ResNet50', 'InceptionV3'],
    Demo: VisionDemo,
  },
  {
    id: 'ai',
    name: 'AI Engineering',
    text: 'Merancang aplikasi berbasis AI yang siap dipakai: dari model dan API hingga antarmuka percakapan.',
    tools: ['Generative AI', 'AI Agent', 'AI Chatbot', 'Azure AI', 'Google AI', 'FastAPI'],
    Demo: AgentDemo,
  },
  {
    id: 'ml',
    name: 'Machine Learning',
    text: 'Melatih dan mengevaluasi model secara terukur, memilih arsitektur terbaik lewat eksperimen yang rapi.',
    tools: ['Python', 'Deep Learning', 'Transfer Learning', 'Data Preprocessing', 'Model Evaluation', 'Riset & Publikasi'],
    Demo: NetworkDemo,
  },
  {
    id: 'devops',
    name: 'Developer Operations',
    text: 'Menjaga sistem tetap stabil, terotomasi, dan mudah dirawat, dari server Linux hingga operasional digital perbankan.',
    tools: ['Linux', 'Shell Scripting', 'Git & GitHub', 'Process Automation', 'Oracle Database', 'IT Operations'],
    Demo: TerminalDemo,
  },
  {
    id: 'data',
    name: 'Data Science',
    text: 'Mengubah data menjadi keputusan: analisis, visualisasi, dan dashboard yang mudah dibaca.',
    tools: ['Data Analysis', 'Data Visualization', 'Dashboard', 'Microsoft Excel', 'MySQL', 'SQL'],
    Demo: QueryDemo,
  },
  {
    id: 'craft',
    name: 'Fondasi & Profesional',
    text: 'Fondasi rekayasa dan kerja tim yang membuat setiap solusi benar-benar sampai ke pengguna.',
    tools: ['React', 'PHP', 'UI/UX · Figma', 'Komunikasi', 'Kepemimpinan', 'Indonesia & English'],
    Demo: CanvasDemo,
  },
];

const STAY = 9000; // how long each discipline holds the stage before the next one

/* One stage, six names. Only the chosen discipline plays; the rest wait as plain text. */
const SkillsSection: React.FC = () => {
  const showRef = useRef<HTMLDivElement>(null);
  const namesRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [run, setRun] = useState(false);
  const [hold, setHold] = useState(false); // pointer or focus inside: stay on this one
  const [chosen, setChosen] = useState(false); // picked by hand: stop moving on by itself

  useEffect(() => {
    const show = showRef.current;
    if (!show || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const io = new IntersectionObserver(([entry]) => setRun(entry.isIntersecting), { threshold: 0.25 });
    io.observe(show);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!run || hold || chosen) return undefined;
    const t = window.setTimeout(() => setActive((i) => (i + 1) % DISCIPLINES.length), STAY);
    return () => window.clearTimeout(t);
  }, [run, hold, chosen, active]);

  /* Phones: the names are one sideways row; keep the current one in view (without moving the page). */
  useEffect(() => {
    const row = namesRef.current;
    const tab = row?.children[active];
    if (!row || !(tab instanceof HTMLElement) || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' });
  }, [active]);

  const pick = (index: number) => { setActive(index); setChosen(true); };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (active + step + DISCIPLINES.length) % DISCIPLINES.length;
    pick(next);
    (namesRef.current?.children[next] as HTMLElement | undefined)?.focus({ preventScroll: true });
  };

  const { id, Demo } = DISCIPLINES[active];

  return (
    <section id="skills" className="pj-section sk relative z-10" aria-labelledby="sk-heading">
      <header className="pj-head">
        <h2 id="sk-heading" className="pj-title">
          <span className="pj-title-a">Keahlian</span>{' '}
          <span className="pj-title-b">Teknologi</span>
        </h2>
      </header>

      <div className="sk-loop"><LogoLoop /></div>

      <div
        ref={showRef}
        className="sk-show"
        onPointerEnter={() => setHold(true)}
        onPointerLeave={() => setHold(false)}
      >
        <div ref={namesRef} className="sk-names" role="tablist" aria-label="Bidang keahlian" onKeyDown={onKeyDown}>
          {DISCIPLINES.map((d, i) => (
            <button
              key={d.id}
              id={`sk-tab-${d.id}`}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-controls="sk-panel"
              tabIndex={i === active ? 0 : -1}
              onClick={() => pick(i)}
            >
              {d.name}
            </button>
          ))}
        </div>

        <div id="sk-panel" className="sk-panel" role="tabpanel" aria-labelledby={`sk-tab-${id}`}>
          <div key={id} className="sk-stage" aria-hidden="true"><Demo run={run} /></div>
          {/* all six texts share one cell, so the page never jumps when they change */}
          <div className="sk-texts">
            {DISCIPLINES.map((d, i) => (
              <div key={d.id} className={i === active ? 'is-on' : ''} aria-hidden={i !== active}>
                <p>{d.text}</p>
                <p className="sk-tools">{d.tools.join(', ')}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
