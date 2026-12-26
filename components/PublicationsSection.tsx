import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import type { Publication } from '../types';
import DragonFruit, { KiwiSlice, OrangeSlice, PitayaSlice } from './DragonFruit';
import './SectionHead.css';
import './PublicationsSection.css';

interface Paper extends Publication {
  id: 'jikstik' | 'gencity';
  kind: string;
  /** short line printed on the book */
  running: string;
  coverTitle: string[];
  published: boolean;
}

const papers: Paper[] = [
  {
    id: 'gencity',
    title: 'Classification of Dragon Fruit Ripeness Level Using Convolutional Neural Networks Architecture',
    venue: '2025 International Conference on Green Energy, Computing and Intelligent Technology (GEN-CITY)',
    running: 'GEN-CITY 2025',
    coverTitle: ['Dragon', 'Fruit', 'Ripeness'],
    kind: 'Paper Konferensi Internasional',
    year: '2026',
    description:
      'Klasifikasi tingkat kematangan buah naga dengan arsitektur Convolutional Neural Network, sebagai penerapan AI untuk pertanian cerdas.',
    tags: ['CNN', 'Deep Learning', 'Agriculture AI', 'Computer Vision'],
    url: 'https://digital-library.theiet.org/doi/10.1049/icp.2026.2110',
    imageUrl: '/publication-gencity.png',
    status: 'Diterima',
    published: false,
  },
  {
    id: 'jikstik',
    // \u2060 keeps "V2-S" on one line
    title: 'Comparative Performance Analysis of EfficientNetV2-\u2060S, InceptionV3, and ResNet50 in Fruit Classification',
    venue: 'Jurnal Ilmiah Komputasi (JIKSTIK), Vol. 24, No. 3, Sinta 4 Accredited',
    running: 'JIKSTIK Vol. 24 No. 3',
    coverTitle: ['Fruit', 'Classifi-', 'cation'],
    kind: 'Artikel Jurnal, Sinta 4',
    year: '2025',
    description:
      'Membandingkan tiga arsitektur deep learning, EfficientNetV2-S, InceptionV3, dan ResNet50, untuk klasifikasi citra buah dengan fokus pada akurasi dan efisiensi komputasi.',
    tags: ['CNN', 'Machine Learning', 'Computer Vision', 'Image Classification'],
    url: 'https://doi.org/10.32409/jikstik.24.3.3842',
    imageUrl: '/publication-jikstik.png',
    status: 'Terbit',
    published: true,
  },
];

const doiOf = (url?: string) => (url ? url.replace(/^https?:\/\/((dx\.)?doi\.org|digital-library\.theiet\.org\/doi)\//, '') : '');

/* ---------- artwork ---------- */
const CoverArt: React.FC<{ id: Paper['id'] }> = ({ id }) =>
  id === 'jikstik' ? (
    <svg className="bk-art" viewBox="0 0 340 280" aria-hidden="true">
      <g transform="translate(262 92) scale(1.5)"><KiwiSlice /></g>
      <g transform="translate(72 176) scale(1.95) rotate(12)"><OrangeSlice /></g>
      <g transform="translate(238 236) scale(1.75)"><PitayaSlice /></g>
    </svg>
  ) : (
    <DragonFruit stage="ripe" className="bk-art bk-art-fruit" />
  );

const Figure: React.FC<{ id: Paper['id'] }> = ({ id }) =>
  id === 'jikstik' ? (
    <svg className="bk-fig" viewBox="0 0 290 128" aria-hidden="true">
      {[22, 64, 106].map((y) => (
        <path key={y} d={`M62 64C84 64 80 ${y} 100 ${y}M206 ${y}C226 ${y} 222 64 240 64`} fill="none" stroke="#17202c" strokeWidth="1" />
      ))}
      <g transform="translate(34 64) scale(0.56)"><OrangeSlice /></g>
      {['EfficientNetV2-S', 'InceptionV3', 'ResNet50'].map((name, k) => (
        <g key={name}>
          <rect x="100" y={22 + k * 42 - 15} width="106" height="30" rx="3" fill="#f2b705" />
          <text x="153" y={22 + k * 42 + 4} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#17202c">{name}</text>
        </g>
      ))}
      <text x="244" y="68" fontSize="12" fontWeight="700" fill="#17202c">Kelas</text>
    </svg>
  ) : (
    <div className="bk-fig bk-fig-ripe">
      {([['raw', 'Mentah'], ['half', 'Setengah'], ['ripe', 'Matang']] as const).map(([stage, label]) => (
        <span key={stage}><DragonFruit stage={stage} />{label}</span>
      ))}
    </div>
  );

/* ---------- the book ---------- */
const Book: React.FC<{ paper: Paper }> = ({ paper }) => (
  <a href={paper.url} target="_blank" rel="noopener noreferrer" className="bk-stage" aria-label={`Buka paper: ${paper.title}`}>
    <span className="bk-shadow" />
    <div className="bk">
      <div className="bk-back" />
      <div className="bk-spine"><span>{paper.running}</span><span>{paper.year}</span></div>
      <div className="bk-edge" />
      <div className="bk-foot" />

      <div className="bk-page">
        <p className="bk-run"><span>{paper.running}</span><span>{paper.year}</span></p>
        <div className="bk-banner"><img src={paper.imageUrl} alt="" loading="lazy" draggable={false} /></div>
        <p className="bk-title">{paper.title}</p>
        <Figure id={paper.id} />
        <p className="bk-cap">Ilustrasi metode</p>
        <p className="bk-doi">DOI {doiOf(paper.url)}</p>
      </div>

      <div className="bk-cover">
        <div className="bk-front">
          <p className="bk-front-top"><span>{paper.running}</span><span>{paper.year}</span></p>
          <p className="bk-front-title">{paper.coverTitle.map((line) => <span key={line}>{line}</span>)}</p>
          <CoverArt id={paper.id} />
        </div>
        <div className="bk-inside">
          {paper.tags.map((tag) => <span key={tag}>{tag}</span>)}
        </div>
      </div>
    </div>
  </a>
);

const DoiRow: React.FC<{ url: string }> = ({ url }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: the link next to it still works */
    }
  };
  return (
    <div className="pb-doi">
      <span className="pb-doi-label">DOI</span>
      <a href={url} target="_blank" rel="noopener noreferrer" className="pb-doi-value">{doiOf(url)}</a>
      <button type="button" onClick={copy} className="pb-doi-btn" aria-label="Salin tautan DOI">
        {copied ? <Check /> : <Copy />}
        <span aria-live="polite">{copied ? 'Tersalin' : 'Salin'}</span>
      </button>
    </div>
  );
};

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

const PublicationsSection: React.FC = () => {
  const listRef = useRef<HTMLDivElement>(null);

  /* Scrolling opens each book (--p: 0 closed, 1 open); the pointer tilts it. Both are eased in one
     rAF loop that stops as soon as everything has settled. */
  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    const stages = Array.from(list.querySelectorAll<HTMLElement>('.bk-stage'));
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      stages.forEach((el) => el.style.setProperty('--p', '1'));
      return undefined;
    }
    const books = stages.map((el) => ({ el, p: 0, x: 0, y: 0, tp: 0, tx: 0, ty: 0 }));
    let raf = 0;
    const frame = () => {
      raf = 0;
      let moving = false;
      books.forEach((b) => {
        const step = (from: number, to: number) => {
          if (Math.abs(to - from) < 0.001) return to;
          moving = true;
          return from + (to - from) * 0.12;
        };
        b.p = step(b.p, b.tp);
        b.x = step(b.x, b.tx);
        b.y = step(b.y, b.ty);
        b.el.style.setProperty('--p', b.p.toFixed(4));
        b.el.style.setProperty('--tx', b.x.toFixed(4));
        b.el.style.setProperty('--ty', b.y.toFixed(4));
      });
      if (moving) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const measure = () => {
      const vh = window.innerHeight;
      books.forEach((b) => {
        const r = b.el.getBoundingClientRect();
        // starts once the middle of the book is on screen, done when it reaches the centre
        b.tp = clamp01((vh * 0.86 - (r.top + r.height / 2)) / (vh * 0.36));
      });
      kick();
    };
    const offs = books.map((b) => {
      const move = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return;
        const r = b.el.getBoundingClientRect();
        b.tx = (event.clientX - r.left) / r.width - 0.5;
        b.ty = (event.clientY - r.top) / r.height - 0.5;
        kick();
      };
      const leave = () => { b.tx = 0; b.ty = 0; kick(); };
      b.el.addEventListener('pointermove', move);
      b.el.addEventListener('pointerleave', leave);
      return () => {
        b.el.removeEventListener('pointermove', move);
        b.el.removeEventListener('pointerleave', leave);
      };
    });
    measure();
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(raf);
      offs.forEach((off) => off());
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <section id="publications" className="pj-section pb-section relative z-10">
      <div className="pj-head pb-head">
        <h2 className="pj-title">
          <span className="pj-title-a">Publikasi</span>{' '}
          <span className="pj-title-b">Ilmiah</span>
        </h2>
        <p className="pj-intro">
          Dua publikasi di bidang computer vision dan deep learning: satu paper konferensi internasional dan
          satu artikel jurnal terakreditasi Sinta 4.
        </p>
      </div>

      <div ref={listRef} className="pb-list">
        {papers.map((paper) => (
          <article key={paper.id} className={`pb-row pb-${paper.id}`}>
            <Book paper={paper} />
            <div className="pb-info">
              <p className="pb-meta">
                <span className="pb-kind">{paper.kind}</span>
                <span className={`pb-status${paper.published ? ' is-published' : ''}`}><i />{paper.status} {paper.year}</span>
              </p>
              <h3 className="pb-title">{paper.title}</h3>
              <p className="pb-venue">{paper.venue}</p>
              <p className="pb-desc">{paper.description}</p>
              {paper.url && <DoiRow url={paper.url} />}
              <a href={paper.url} target="_blank" rel="noopener noreferrer" className="pb-read">
                Baca publikasi <ArrowUpRight />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default PublicationsSection;
