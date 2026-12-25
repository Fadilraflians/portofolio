import React, { useEffect, useState } from 'react';
import DragonFruit from './DragonFruit';
import type { Ripeness } from './DragonFruit';

/* Small looping scenes, one per discipline. They only tick while `run` is true (section on screen,
   motion allowed); otherwise they rest on `rest`, which is always a complete, readable frame. */
const useLoop = (steps: number, ms: number, run: boolean, rest: number) => {
  const [step, setStep] = useState(rest);
  useEffect(() => {
    if (!run) return undefined;
    const t = window.setInterval(() => setStep((s) => (s + 1) % steps), ms);
    return () => window.clearInterval(t);
  }, [run, steps, ms]);
  return [step, setStep] as const;
};

interface DemoProps { run: boolean }

/* ---------- Computer Vision: a scanner that locks onto each fruit ---------- */
const FRUITS: { stage: Ripeness; label: string }[] = [
  { stage: 'raw', label: 'Mentah' },
  { stage: 'half', label: 'Setengah matang' },
  { stage: 'ripe', label: 'Matang' },
];
export const VisionDemo: React.FC<DemoProps> = ({ run }) => {
  const [hold, setHold] = useState(false);
  const [active, setActive] = useLoop(3, 2300, run && !hold, 2);
  return (
    <div className="dv" onPointerLeave={() => setHold(false)}>
      {FRUITS.map((f, i) => (
        <div
          key={f.stage}
          className={`dv-fruit${i === active ? ' is-on' : ''}`}
          onPointerEnter={() => { setHold(true); setActive(i); }}
        >
          <DragonFruit stage={f.stage} />
        </div>
      ))}
      <div className="dv-lock" style={{ transform: `translateX(${active * 100}%)` }}>
        <div><i /><i /><i /><i /><b /></div>
        <span>{FRUITS[active].label}</span>
      </div>
    </div>
  );
};

/* ---------- AI Engineering: an agent that calls the model, then answers ---------- */
const ANSWER = 'Sudah. Kulitnya merah merata dan ujung sisiknya mulai layu, jadi siap dipanen.'.split(' ');
export const AgentDemo: React.FC<DemoProps> = ({ run }) => {
  const [step] = useLoop(6, 1300, run, 4);
  return (
    <div className="da">
      <div className="da-ask is-on">
        <DragonFruit stage="ripe" />
        <span>Buah naga ini sudah matang?</span>
      </div>
      <div className={`da-tool${step >= 1 ? ' is-on' : ''}${step >= 2 ? ' is-done' : ''}`}>
        <i /><code>klasifikasi_citra(foto)</code>
      </div>
      <p className={`da-answer${step >= 2 ? ' is-on' : ''}`}>
        {ANSWER.map((word, k) => (
          <span key={`${word}-${k}`} style={{ transitionDelay: step >= 2 ? `${k * 90}ms` : '0ms' }}>{word} </span>
        ))}
      </p>
    </div>
  );
};

/* ---------- Developer Operations: a terminal that types ---------- */
const SCRIPT = [
  { cmd: 'git push origin main', out: 'main -> main' },
  { cmd: './deploy.sh', out: 'build, test, release: selesai' },
  { cmd: 'systemctl status portofolio', out: 'active (running)' },
];
const PAUSE = 9;
const STARTS = SCRIPT.map((_, i) => SCRIPT.slice(0, i).reduce((n, l) => n + l.cmd.length + PAUSE * 2, 0));
const SCRIPT_END = STARTS[2] + SCRIPT[2].cmd.length + PAUSE;
const PIPE = ['Build', 'Test', 'Release'];
export const TerminalDemo: React.FC<DemoProps> = ({ run }) => {
  const [tick] = useLoop(SCRIPT_END + 75, 60, run, SCRIPT_END);
  // the three stages finish one after another once ./deploy.sh has been typed
  const built = tick - (STARTS[1] + SCRIPT[1].cmd.length);
  const stage = built < 0 ? -1 : Math.min(3, Math.floor(built / 6));
  return (
    <>
      <div className="dt">
        {SCRIPT.map((line, i) => {
          const typed = tick - STARTS[i];
          const current = typed >= 0 && (i === 2 || tick < STARTS[i + 1]);
          return (
            <div key={line.cmd} className="dt-line" style={{ opacity: typed >= 0 ? 1 : 0 }}>
              <p><b>$</b> {line.cmd.slice(0, Math.max(0, typed))}{current && <i />}</p>
              <p className="dt-out" style={{ opacity: typed >= line.cmd.length + PAUSE ? 1 : 0 }}>{line.out}</p>
            </div>
          );
        })}
      </div>
      <ol className="dt-pipe" style={{ '--done': Math.max(0, Math.min(2, stage)) / 2 } as React.CSSProperties}>
        {PIPE.map((name, i) => (
          <li key={name} className={stage > i ? 'is-done' : stage === i ? 'is-on' : ''}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M6.5 12.5l3.6 3.6 7.4-8" /></svg>
            {name}
          </li>
        ))}
      </ol>
    </>
  );
};

/* ---------- Machine Learning: signal moving through a network ---------- */
const LAYERS = [5, 7, 7, 3];
const CLASSES = ['Mentah', 'Setengah matang', 'Matang'];
const NODES = LAYERS.flatMap((n, l) =>
  Array.from({ length: n }, (_, k) => ({ l, k, x: 236 + l * 122, y: 190 + (k - (n - 1) / 2) * (l === 3 ? 72 : 46) })));
const EDGES = NODES.flatMap((a) => NODES.filter((b) => b.l === a.l + 1).map((b) => ({ a, b })));
export const NetworkDemo: React.FC<DemoProps> = ({ run }) => {
  const [near, setNear] = useState(-1);
  const [wave] = useLoop(7, 620, run, 5);
  const onMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const m = event.currentTarget.getScreenCTM();
    if (!m) return;
    const x = (event.clientX - m.e) / m.a;
    const y = (event.clientY - m.f) / m.d;
    let best = 0;
    NODES.forEach((n, i) => {
      if (Math.hypot(n.x - x, n.y - y) < Math.hypot(NODES[best].x - x, NODES[best].y - y)) best = i;
    });
    setNear(Math.hypot(NODES[best].x - x, NODES[best].y - y) < 60 ? best : -1);
  };
  const focus = near >= 0 ? NODES[near] : null;
  const answered = wave >= 4;
  return (
    <div className="dn">
      <div className={`dn-photo${wave === 0 ? ' is-on' : ''}`}><DragonFruit stage="ripe" /></div>
      <svg viewBox="0 0 800 380" onPointerMove={onMove} onPointerLeave={() => setNear(-1)} aria-hidden="true">
        {Array.from({ length: 5 }, (_, k) => (
          <line key={k} x1={150} y1={190 + (k - 2) * 24} x2={236} y2={190 + (k - 2) * 46} className={wave === 0 ? 'is-on' : ''} />
        ))}
        {EDGES.map(({ a, b }) => {
          const on = focus
            ? a === focus || b === focus
            : a.l === wave - 1 && (a.l === 2 ? b.k === 2 : (a.k * 3 + b.k * 5) % 4 === 0);
          return <line key={`${a.l}${a.k}${b.k}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={on ? 'is-on' : ''} />;
        })}
        {NODES.map((n) => {
          const on = focus
            ? n === focus || Math.abs(n.l - focus.l) === 1
            : n.l === 3 ? answered && n.k === 2 : n.l === wave - 1 || n.l === wave;
          return <circle key={`${n.l}${n.k}`} cx={n.x} cy={n.y} r={n === focus ? 12 : n.l === 3 ? 10 : 8} className={on ? 'is-on' : ''} />;
        })}
        {CLASSES.map((name, k) => (
          <text key={name} y={190 + (k - 1) * 72} dominantBaseline="central" className={answered && k === 2 ? 'is-on' : ''}>
            {name.split(' ').map((word, i, all) => <tspan key={word} x={624} dy={i ? '1.1em' : `${(1 - all.length) * 0.55}em`}>{word}</tspan>)}
          </text>
        ))}
      </svg>
    </div>
  );
};

/* ---------- Data Science: ORDER BY actually sorts the bars ---------- */
const BARS = [['Jan', 46], ['Feb', 72], ['Mar', 38], ['Apr', 90], ['Mei', 58], ['Jun', 100], ['Jul', 66]] as const;
const RANK = BARS.map(([, v]) => BARS.filter(([, w]) => w > v).length);
export const QueryDemo: React.FC<DemoProps> = ({ run }) => {
  const [step] = useLoop(2, 2800, run, 1);
  const sorted = step === 1;
  return (
    <div className="dq">
      <pre><code>
        <b>SELECT</b> bulan, <b>SUM</b>(total){'\n'}
        <b>FROM</b> transaksi{'\n'}
        <b>GROUP BY</b> bulan{'\n'}
        <span className={sorted ? 'is-on' : ''}><b>ORDER BY</b> 2 <b>DESC</b></span>
      </code></pre>
      <div className="dq-bars">
        {BARS.map(([month, value], i) => (
          <div
            key={month}
            className={sorted && RANK[i] === 0 ? 'is-top' : ''}
            style={{ transform: `translateX(${(sorted ? RANK[i] : i) * 100}%)`, transitionDelay: `${i * 45}ms` }}
          >
            <i style={{ height: `calc((100% - 28px) * ${value / 100})` }}>{RANK[i] === 0 && <b>Tertinggi</b>}</i>
            <span>{month}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------- Fondasi & Profesional: a screen going from wireframe to finished, by two people ---------- */
const SLOTS = ['08.00', '09.00', '10.00', '11.00'];
const CODE = '<PesanRuang kapasitas={8} />';
export const CanvasDemo: React.FC<DemoProps> = ({ run }) => {
  const [step] = useLoop(5, 1700, run, 3); // wireframe, content, colour, picked slot, component
  return (
    <div className={`dc dc-${step}`}>
      <div className="dc-frame">
        <div className="dc-card">
          <div className="dc-room" aria-hidden="true"><i /><i /><i /><i /><i /><i /><b /></div>
          <strong><span>Ruang Rapat</span></strong>
          <small><span>Kapasitas 8 orang</span></small>
          <ul>{SLOTS.map((slot, k) => <li key={slot} className={k === 2 ? 'is-pick' : ''}><span>{slot}</span></li>)}</ul>
          <em><span>Pesan ruang</span></em>
        </div>
        <i /><i /><i /><i />
      </div>
      <code className="dc-code">{CODE}</code>
      <div className="dc-cursor dc-me">
        <svg viewBox="0 0 20 20"><path d="M2 2l6 16 2.4-6.6L17 9z" fill="#6fdcc4" stroke="#040b09" strokeWidth="1.2" strokeLinejoin="round" /></svg>
        <span>Fadil</span>
      </div>
      <div className="dc-cursor dc-team">
        <svg viewBox="0 0 20 20"><path d="M2 2l6 16 2.4-6.6L17 9z" fill="#e9cd93" stroke="#040b09" strokeWidth="1.2" strokeLinejoin="round" /></svg>
        <span>Tim</span>
      </div>
    </div>
  );
};
