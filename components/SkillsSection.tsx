import React, { useEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Aperture,
  ArrowUpRight,
  Atom,
  Boxes,
  BrainCircuit,
  ChartLine,
  ChartPie,
  Cloud,
  Code,
  Database,
  FileSpreadsheet,
  Filter,
  Gauge,
  GitBranch,
  Infinity as InfinityIcon,
  Languages,
  Layers,
  LayoutDashboard,
  MessageCircle,
  MessagesSquare,
  Microscope,
  Network,
  PenTool,
  ScanEye,
  ServerCog,
  Smartphone,
  Sparkles,
  SquareTerminal,
  Table2,
  Terminal,
  Users,
  Bot,
  Workflow,
  Zap,
  Eye,
  Compass,
} from 'lucide-react';
import './SkillsSection.css';

interface Tool {
  name: string;
  note: string;
  icon: LucideIcon;
}

interface Discipline {
  id: string;
  /** shown in the index list */
  name: string;
  /** panel title: plain part, then the serif-italic accent */
  title: string;
  accent: string;
  tag: string;
  icon: LucideIcon;
  description: string;
  tools: Tool[];
  usedIn: string[];
}

const disciplines: Discipline[] = [
  {
    id: 'devops',
    name: 'Developer Operations',
    title: 'Developer',
    accent: 'Operations',
    tag: 'DevOps',
    icon: InfinityIcon,
    description:
      'Menjaga sistem tetap stabil, terotomasi, dan mudah dirawat, dari server Linux hingga operasional digital perbankan.',
    tools: [
      { name: 'Linux', note: 'Server & OS', icon: SquareTerminal },
      { name: 'Shell Scripting', note: 'Otomasi tugas', icon: Terminal },
      { name: 'Git & GitHub', note: 'Version control', icon: GitBranch },
      { name: 'Process Automation', note: 'Alur kerja', icon: Workflow },
      { name: 'Oracle Database', note: 'Enterprise DB', icon: Database },
      { name: 'IT Operations', note: 'Digital ops', icon: ServerCog },
    ],
    usedIn: ['BNI · IT & Digital Operations', 'Asisten Praktikum Sistem Operasi'],
  },
  {
    id: 'ai',
    name: 'AI Engineering',
    title: 'AI',
    accent: 'Engineering',
    tag: 'Applied AI',
    icon: Sparkles,
    description:
      'Merancang aplikasi berbasis AI yang siap dipakai: dari model dan API hingga antarmuka percakapan.',
    tools: [
      { name: 'Generative AI', note: 'LLM apps', icon: Sparkles },
      { name: 'AI Agent', note: 'Agentic flow', icon: Bot },
      { name: 'AI Chatbot', note: 'Conversational', icon: MessagesSquare },
      { name: 'Azure AI', note: 'Cloud AI', icon: Cloud },
      { name: 'Google AI', note: 'Cloud AI', icon: Compass },
      { name: 'FastAPI', note: 'Model serving', icon: Zap },
    ],
    usedIn: ['Custom Dashboard · AI Chatbot', 'Sertifikasi Azure AI & Google AI'],
  },
  {
    id: 'ml',
    name: 'Machine Learning',
    title: 'Machine',
    accent: 'Learning',
    tag: 'Modelling',
    icon: BrainCircuit,
    description:
      'Melatih dan mengevaluasi model secara terukur, memilih arsitektur terbaik lewat eksperimen yang rapi.',
    tools: [
      { name: 'Python', note: 'Bahasa utama', icon: Code },
      { name: 'Deep Learning', note: 'CNN', icon: BrainCircuit },
      { name: 'Transfer Learning', note: 'Pretrained', icon: Network },
      { name: 'Data Preprocessing', note: 'Augmentasi', icon: Filter },
      { name: 'Model Evaluation', note: 'Akurasi · F1', icon: Gauge },
      { name: 'Riset & Publikasi', note: 'Ilmiah', icon: Microscope },
    ],
    usedIn: ['GEN-CITY 2025 · Conference Paper', 'JIKSTIK · Sinta 4'],
  },
  {
    id: 'cv',
    name: 'Computer Vision',
    title: 'Computer',
    accent: 'Vision',
    tag: 'Visual AI',
    icon: ScanEye,
    description:
      'Mengajari mesin melihat: klasifikasi citra untuk masalah nyata, seperti tingkat kematangan buah naga.',
    tools: [
      { name: 'Image Classification', note: 'Citra', icon: Eye },
      { name: 'VGG16', note: 'CNN', icon: Boxes },
      { name: 'MobileNetV2', note: 'Model ringan', icon: Smartphone },
      { name: 'EfficientNetV2-S', note: 'CNN', icon: Gauge },
      { name: 'ResNet50', note: 'Residual net', icon: Layers },
      { name: 'InceptionV3', note: 'CNN', icon: Aperture },
    ],
    usedIn: ['Dragon Fruit Classification System', 'Studi EfficientNetV2-S · InceptionV3 · ResNet50'],
  },
  {
    id: 'data',
    name: 'Data Science',
    title: 'Data',
    accent: 'Science',
    tag: 'Insight',
    icon: ChartLine,
    description:
      'Mengubah data menjadi keputusan: analisis, visualisasi, dan dashboard yang mudah dibaca.',
    tools: [
      { name: 'Data Analysis', note: 'Eksplorasi', icon: ChartLine },
      { name: 'Data Visualization', note: 'Storytelling', icon: ChartPie },
      { name: 'Dashboard', note: 'Monitoring', icon: LayoutDashboard },
      { name: 'Microsoft Excel', note: 'Analitik', icon: FileSpreadsheet },
      { name: 'MySQL', note: 'Relational DB', icon: Database },
      { name: 'SQL', note: 'Query', icon: Table2 },
    ],
    usedIn: ['Custom Dashboard', 'SPACIO · InJourney Airports'],
  },
  {
    id: 'craft',
    name: 'Fondasi & Profesional',
    title: 'Fondasi',
    accent: 'Profesional',
    tag: 'Craft',
    icon: Atom,
    description:
      'Fondasi rekayasa dan kerja tim yang membuat setiap solusi benar-benar sampai ke pengguna.',
    tools: [
      { name: 'React', note: 'Frontend', icon: Atom },
      { name: 'PHP', note: 'Backend', icon: Code },
      { name: 'UI/UX · Figma', note: 'Desain', icon: PenTool },
      { name: 'Komunikasi', note: 'Presentasi', icon: MessageCircle },
      { name: 'Kepemimpinan', note: 'Tim', icon: Users },
      { name: 'Indonesia & English', note: 'Bahasa', icon: Languages },
    ],
    usedIn: ['GDSC Telkom University', 'BPM HIMAIF Telkom University'],
  },
];

const toolCount = disciplines.reduce((sum, d) => sum + d.tools.length, 0);
const pad = (n: number) => String(n).padStart(2, '0');
const AUTOPLAY_MS = 7000;
const WIDE = '(min-width: 1024px)';

/* Spotlight that follows the pointer inside a tile. */
const trackPointer = (event: React.PointerEvent<HTMLElement>) => {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
  el.style.setProperty('--my', `${event.clientY - rect.top}px`);
};

const Emblem: React.FC<{ icon: LucideIcon }> = ({ icon: Icon }) => (
  <div className="sk-emblem" aria-hidden="true">
    <svg viewBox="0 0 120 120">
      <defs>
        <linearGradient id="skArc" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f8fafc" />
          <stop offset="0.55" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className="sk-emblem-ticks">
        {Array.from({ length: 60 }, (_, k) => (
          <line key={k} x1="60" y1="3" x2="60" y2={k % 5 === 0 ? 9 : 6} transform={`rotate(${k * 6} 60 60)`} />
        ))}
      </g>
      <circle className="sk-emblem-dash" cx="60" cy="60" r="47" />
      <g className="sk-emblem-arc">
        <circle cx="60" cy="60" r="38" fill="none" stroke="url(#skArc)" strokeWidth="1.4" strokeDasharray="150 89" strokeLinecap="round" />
        <circle cx="60" cy="22" r="2.4" fill="#fff" />
      </g>
    </svg>
    <span className="sk-emblem-core"><Icon /></span>
  </div>
);

const Panel: React.FC<{ d: Discipline; index: number }> = ({ d, index }) => (
  <article
    className="sk-panel"
    role="tabpanel"
    id={`sk-panel-${d.id}`}
    aria-labelledby={`sk-tab-${d.id}`}
  >
    <div className="sk-panel-corners" aria-hidden="true"><i /><i /><i /><i /></div>
    <span className="sk-panel-ghost" aria-hidden="true">{pad(index + 1)}</span>

    <div className="sk-panel-top">
      <Emblem icon={d.icon} />
      <div className="sk-panel-copy">
        <p className="sk-panel-kicker">
          <span>Disiplin {pad(index + 1)} / {pad(disciplines.length)}</span>
          <i />
          <span>{d.tag}</span>
        </p>
        <h3 className="sk-panel-title">
          <span className="sk-reveal-line"><span>{d.title}</span></span>{' '}
          <span className="sk-reveal-line"><em>{d.accent}</em></span>
        </h3>
        <p className="sk-panel-desc">{d.description}</p>
      </div>
    </div>

    <ul className="sk-tools">
      {d.tools.map((tool, k) => {
        const Icon = tool.icon;
        return (
          <li
            key={tool.name}
            className="sk-tool"
            style={{ '--i': k } as React.CSSProperties}
            onPointerMove={trackPointer}
          >
            <span className="sk-tool-icon"><Icon aria-hidden="true" /></span>
            <span className="sk-tool-text">
              <b>{tool.name}</b>
              <small>{tool.note}</small>
            </span>
            <span className="sk-tool-no" aria-hidden="true">{pad(k + 1)}</span>
          </li>
        );
      })}
    </ul>

    <footer className="sk-panel-foot">
      <span className="sk-panel-foot-label">Diterapkan di</span>
      <span className="sk-panel-foot-list">
        {d.usedIn.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </span>
    </footer>
  </article>
);

const marqueeTop = disciplines.map((d) => d.name);
const marqueeBottom = disciplines.flatMap((d) => d.tools.map((t) => t.name));

const SkillsSection: React.FC = () => {
  const [active, setActive] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [inView, setInView] = useState(false);
  const [entered, setEntered] = useState(false);
  // Wide screens: list + detail side by side. Narrow: the detail opens under its row.
  const [wide, setWide] = useState(() => window.matchMedia?.(WIDE).matches ?? true);
  const sectionRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setEntered(true);
      },
      { threshold: 0.12 },
    );
    io.observe(section);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) setAutoplay(false);
    const query = window.matchMedia?.(WIDE);
    if (!query) return undefined;
    const onChange = () => setWide(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const choose = (index: number) => {
    setAutoplay(false); // the visitor took over
    setActive(index);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    let next = -1;
    if (event.key in keys) next = (active + keys[event.key] + disciplines.length) % disciplines.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = disciplines.length - 1;
    if (next < 0) return;
    event.preventDefault();
    choose(next);
    tabRefs.current[next]?.focus();
  };

  const classes = ['sk'];
  if (entered) classes.push('is-in');
  if (autoplay && inView && wide) classes.push('is-auto');

  return (
    <section id="skills" ref={sectionRef} className={classes.join(' ')} aria-labelledby="sk-heading">
      <div className="sk-bg" aria-hidden="true">
        <div className="sk-glow" />
        <div className="sk-guides"><i /><i /><i /><i /></div>
        <div className="sk-mega">EXPERTISE</div>
      </div>

      <div className="sk-wrap">
        {/* ---------- Header ---------- */}
        <header className="sk-head">
          <div className="sk-head-main">
            <p className="sk-eyebrow"><span>(05)</span> Keahlian &amp; Teknologi</p>
            <h2 id="sk-heading" className="sk-title">
              <span className="sk-reveal-line"><span className="sk-title-a">Keahlian</span></span>
              <span className="sk-reveal-line"><span className="sk-title-b">Teknologi</span></span>
            </h2>
          </div>
          <div className="sk-head-side">
            <p>
              Enam disiplin yang saling menguatkan, dari infrastruktur dan operasi hingga model AI yang
              benar-benar dipakai. Pilih satu untuk melihat teknologi di baliknya.
            </p>
            <dl className="sk-stats">
              <div><dt>Disiplin</dt><dd>{pad(disciplines.length)}</dd></div>
              <div><dt>Teknologi &amp; kompetensi</dt><dd>{toolCount}</dd></div>
              <div><dt>Publikasi ilmiah</dt><dd>02</dd></div>
            </dl>
          </div>
        </header>

        {/* ---------- Discipline index + detail ---------- */}
        <div className="sk-board">
          <div
            className="sk-index"
            role="tablist"
            aria-label="Disiplin keahlian"
            aria-orientation="vertical"
            onKeyDown={onKeyDown}
          >
            {disciplines.map((d, i) => {
              const isActive = i === active;
              return (
                <React.Fragment key={d.id}>
                  <button
                    type="button"
                    role="tab"
                    id={`sk-tab-${d.id}`}
                    ref={(el) => { tabRefs.current[i] = el; }}
                    aria-selected={isActive}
                    aria-controls={`sk-panel-${d.id}`}
                    tabIndex={isActive ? 0 : -1}
                    className={`sk-tab${isActive ? ' is-active' : ''}`}
                    style={{ '--i': i } as React.CSSProperties}
                    onClick={() => choose(i)}
                    onPointerMove={trackPointer}
                  >
                    <span className="sk-tab-no">{pad(i + 1)}</span>
                    <span className="sk-tab-name">{d.name}</span>
                    <span className="sk-tab-count">{pad(d.tools.length)}</span>
                    <span className="sk-tab-arrow"><ArrowUpRight aria-hidden="true" /></span>
                    <span className="sk-tab-progress" aria-hidden="true">
                      {isActive && wide && autoplay && (
                        <i
                          key={`${active}-${autoplay}`}
                          style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
                          onAnimationEnd={() => setActive((n) => (n + 1) % disciplines.length)}
                        />
                      )}
                    </span>
                  </button>
                  {isActive && !wide && (
                    <div className="sk-inline">
                      <Panel d={d} index={i} />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {wide && (
            <div className="sk-stage">
              <Panel key={disciplines[active].id} d={disciplines[active]} index={active} />
            </div>
          )}
        </div>
      </div>

      {/* ---------- Marquee ---------- */}
      <div className="sk-marquee" aria-hidden="true">
        <div className="sk-marquee-row sk-marquee-big">
          <div className="sk-marquee-track">
            {[0, 1].map((copy) => (
              <span key={copy} className="sk-marquee-set">
                {marqueeTop.map((name, k) => (
                  <React.Fragment key={name}>
                    <span className={k % 2 ? 'is-outline' : ''}>{name}</span>
                    <i>&#10022;</i>
                  </React.Fragment>
                ))}
              </span>
            ))}
          </div>
        </div>
        <div className="sk-marquee-row sk-marquee-small">
          <div className="sk-marquee-track">
            {[0, 1].map((copy) => (
              <span key={copy} className="sk-marquee-set">
                {marqueeBottom.map((name) => (
                  <React.Fragment key={name}>
                    <span>{name}</span>
                    <i>/</i>
                  </React.Fragment>
                ))}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
