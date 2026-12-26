import React, { useEffect, useRef, useState } from 'react';
import type { Experience } from '../types';
import './SectionHead.css';
import './ExperienceSection.css';

const experienceData: Experience[] = [
  {
    title: 'IT & Digital Operations',
    company: 'PT. Bank Negara Indonesia (Persero) Tbk.',
    type: 'Pekerjaan / On-site',
    period: 'Sep 2026 – Sekarang',
    location: 'Jakarta, Indonesia · On-site',
    logoUrl: '/logo-bni.png',
    highlights: [
      'Membangun custom dashboard dengan chatbot AI yang dapat ditanya untuk menggali insight dari data.',
      'Chatbot dapat membuatkan card dan chart secara langsung: pie, line, bar, scatter, area, dan donut chart.',
      'Mengembangkan frontend dashboard menggunakan React dengan database Oracle.',
      'Merancang ikon chatbot AI dalam bentuk 3D untuk tampilan dashboard yang lebih interaktif.',
      'Membuat tampilan peta 3D untuk BOK Puskesmas dan tampilan 3D kantor untuk PMO Tools.',
    ],
    skills: ['React', 'Oracle Database', 'AI Chatbot', 'Data Visualization', '3D Visualization', 'Government Technology'],
  },
  {
    title: 'Airport Application Strategy Intern',
    company: 'InJourney Airports (PT Angkasa Pura Indonesia)',
    type: 'Magang Industri / Internship',
    period: 'Agu 2025 – Sep 2025',
    location: 'Tangerang, Banten · On-site',
    logoUrl: '/logo-injourney.png',
    highlights: [
      'Mendukung pengelolaan sistem TI dan solusi digital operasional bandara untuk optimalisasi alur kerja perusahaan.',
      'Mengembangkan SPACIO, platform digital reservasi ruang rapat pintar yang mengefisiensikan alur booking internal.',
      'Membantu otomatisasi proses bisnis dan analisis data sistem digitalisasi internal korporat.',
      'Berkolaborasi pada integrasi infrastruktur TI dan tools digital pendukung transformasi digital bandara.',
    ],
    skills: ['Spacio System', 'Data Analysis', 'Web Development', 'Process Automation', 'FastAPI'],
  },
  {
    title: 'Operating System Practicum Assistant',
    company: 'Laboratorium Informatika Telkom University',
    type: 'Akademik / Asisten Laboratorium',
    period: 'Sep 2024 – Jul 2025',
    location: 'Bandung, Jawa Barat · On-site',
    logoUrl: '/logo-informatics-lab.png',
    highlights: [
      'Membimbing mahasiswa dalam pemahaman konsep Sistem Operasi dan lingkungan berbasis Linux.',
      'Memandu sesi praktikum, mendampingi pemecahan masalah teknis (troubleshooting), dan penilaian praktikum.',
      'Mengasah kemampuan mentoring teknis, kepemimpinan laboratorium, dan komunikasi efektif.',
    ],
    skills: ['Linux', 'Operating Systems', 'Shell Scripting', 'Mentoring'],
  },
  {
    title: 'Dewan Urusan Rumah Tangga',
    company: 'BPM HIMAIF Telkom University',
    type: 'Organisasi Mahasiswa',
    period: 'Jan 2024 – Mei 2025',
    location: 'Bandung · On-site',
    logoUrl: '/logo-bpm-if.png',
    highlights: [
      'Mengelola proses rekrutmen panitia pemilihan umum himpunan (BPM Oprec PPUH).',
      'Mengkoordinasikan logistik dan pengadaan sarana tempat untuk program kerja BPM Sehat.',
      'Berkolaborasi lintas divisi untuk mendukung efisiensi operasional organisasi.',
    ],
    skills: ['Leadership', 'Event Management', 'Operational Logistics', 'Teamwork'],
  },
  {
    title: 'Member / Core Developer',
    company: 'GDSC Telkom University Bandung',
    type: 'Komunitas / Developer Club',
    period: 'Des 2023 – Mei 2024',
    location: 'Bandung · On-site',
    logoUrl: '/logo-gdsc.png',
    highlights: [
      'Merancang skema database relasional MySQL untuk data reservasi dan profil pengguna.',
      'Membangun RESTful API dengan FastAPI dan PHP untuk autentikasi dan logika pemesanan.',
      'Mengembangkan fungsi utama Spacio untuk otomatisasi alur kerja dan ketersediaan waktu nyata (real-time).',
    ],
    skills: ['FastAPI', 'MySQL', 'PHP', 'Machine Learning', 'Computer Vision'],
  },
];

/* The career drawn as a circuit: every employer is a chip, joined by gold thread. Scrolling sends
   the current down the thread; a chip and its story light up when the current arrives. */
interface Wire { d: string; side: string; via: [number, number]; top: number; bottom: number }
const FOCUS = 0.6; // where on the screen the current is (share of its height)

const ExperienceSection: React.FC = () => {
  const lineRef = useRef<HTMLDivElement>(null);
  const [wires, setWires] = useState<Wire[]>([]);
  const [open, setOpen] = useState<string[]>([]); // phones show two highlights until asked for the rest

  /* Route the threads from chip to chip, whatever height the texts have. */
  useEffect(() => {
    const line = lineRef.current;
    if (!line) return undefined;
    const route = () => {
      const box = line.getBoundingClientRect();
      const chips = Array.from(line.querySelectorAll<HTMLElement>('.xp-chip')).map((chip) => {
        const r = chip.getBoundingClientRect();
        return { x: r.left - box.left + r.width / 2, top: r.top - box.top, bottom: r.bottom - box.top, half: r.width / 2 };
      });
      setWires(chips.map((chip, i) => {
        const next = chips[i + 1];
        const y0 = chip.bottom;
        const y1 = next ? next.top : box.height;
        const dir = i % 2 ? -1 : 1;
        const jog = Math.min(chip.half * 0.62, Math.max(0, (y1 - y0 - 90) / 2)); // one 45 degree step aside and back
        const { x } = chip;
        const d = `M${x} ${y0}V${y0 + 34}l${dir * jog} ${jog}V${y1 - 34 - jog}l${-dir * jog} ${jog}V${y1}`;
        // a second thread leaves the chip beside it and ends in a via
        const sx = x - dir * chip.half * 0.4;
        const out = chip.half * 0.5;
        const end = y0 + Math.min(y1 - y0 - 40, 150 + (i % 3) * 46);
        return { d, side: `M${sx} ${y0}V${y0 + 20}l${-dir * out} ${out}V${end}`, via: [sx - dir * out, end] as [number, number], top: y0, bottom: y1 };
      }));
    };
    const ro = new ResizeObserver(route);
    ro.observe(line);
    document.fonts?.ready.then(route);
    return () => ro.disconnect();
  }, []);

  /* Current position -> --s on each thread, data-lit on each job. */
  useEffect(() => {
    const line = lineRef.current;
    if (!line) return undefined;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.innerHeight * FOCUS - line.getBoundingClientRect().top;
      line.querySelectorAll<SVGGElement>('g[data-top]').forEach((g) => {
        const top = Number(g.dataset.top);
        g.style.setProperty('--s', Math.min(1, Math.max(0, (y - top) / (Number(g.dataset.bottom) - top))).toFixed(4));
      });
      line.querySelectorAll<HTMLElement>('.xp-job').forEach((job) => { job.dataset.lit = y > job.offsetTop ? '1' : '0'; });
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [wires]);

  return (
    <section id="experience" className="pj-section xp relative z-10" aria-labelledby="xp-heading">
      <header className="pj-head">
        <h2 id="xp-heading" className="pj-title">Pengalaman <span className="pj-title-b">Kerja &amp; Organisasi</span></h2>
      </header>

      <div ref={lineRef} className="xp-line">
        <svg className="xp-wires" aria-hidden="true">
          {wires.map((wire) => (
            <g key={wire.top} data-top={wire.top} data-bottom={wire.bottom}>
              <path className="xp-thread" d={wire.side} />
              <circle cx={wire.via[0]} cy={wire.via[1]} r="5" />
              <path className="xp-thread" d={wire.d} />
              <path className="xp-live" pathLength={1} d={wire.d} />
            </g>
          ))}
        </svg>
        {experienceData.map((job) => (
          <article key={job.title} className={`xp-job${open.includes(job.title) ? ' is-open' : ''}`}>
            <div className="xp-when">
              <p>{job.period}</p>
              <span>{job.location}</span>
            </div>
            <div className="xp-chip"><div>{job.logoUrl && <img src={job.logoUrl} alt="" loading="lazy" />}</div></div>
            <div className="xp-what">
              <h3>{job.title}</h3>
              <p className="xp-where">{job.company}</p>
              <ul>{job.highlights.map((item) => <li key={item}>{item}</li>)}</ul>
              {job.highlights.length > 2 && (
                <button type="button" className="xp-more" aria-expanded={open.includes(job.title)} onClick={() => setOpen((now) => (now.includes(job.title) ? now.filter((t) => t !== job.title) : [...now, job.title]))}>
                  {open.includes(job.title) ? 'Ringkas' : 'Selengkapnya'}
                </button>
              )}
              <p className="xp-skills">{job.skills.join(', ')}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default ExperienceSection;
