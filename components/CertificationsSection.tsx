import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import type { Certification } from '../types';
import './SectionHead.css';
import './CertificationsSection.css';

// Details match the certificate PDFs in /public/certificates (thumbnails in /thumbs).
const CERTIFICATES: Certification[] = [
  {
    title: 'Intelligent by Design: Build an AI Agent',
    issuer: 'IBM SkillsBuild',
    date: 'Mei 2026',
    credentialId: 'ALM-COURSE_3946359',
    skills: ['AI Agent', 'Generative AI'],
    credentialUrl: '/certificates/ibm-build-ai-agent.pdf',
  },
  {
    title: 'AI Agent for Programming',
    issuer: 'Hacktiv8 Indonesia',
    date: 'Mei 2026',
    credentialId: '07228/H8/CSR/ISUE/V/2026',
    skills: ['AI Agent', 'Programming'],
    credentialUrl: '/certificates/IT%20-%20AI%20Agent%20for%20Progamming.pdf',
    thumbnailUrl: '/certificates/thumbs/ai-agent-programming.svg',
  },
  {
    title: 'AI for Work & Career Readiness with Google AI Products',
    issuer: 'Hacktiv8 Indonesia',
    date: 'Mei 2026',
    credentialId: '04484/H8/CSR/MBA2/V/2026',
    skills: ['Artificial Intelligence', 'Google AI'],
    credentialUrl: '/certificates/hacktiv8-ai-for-work.pdf',
  },
  {
    title: 'AI Engineer for Milenial (Micro Skill)',
    issuer: 'Digital Talent Scholarship · Komdigi',
    date: 'Mei 2026',
    credentialId: '22910029850-20496/MS/BLSDM.Komdigi/2026',
    skills: ['Artificial Intelligence', 'Machine Learning'],
    credentialUrl: '/certificates/dts-ai-engineering.pdf',
  },
  {
    title: 'Preparation Course for Azure AI Fundamentals (AI-900)',
    issuer: 'Microsoft · elevAIte Indonesia',
    date: 'Mei 2025',
    credentialId: 'cbf3f9d3',
    skills: ['Azure AI', 'Artificial Intelligence'],
    credentialUrl: '/certificates/microsoft-ai-fundamentals.pdf',
  },
  {
    title: 'Intensive Bootcamp Microsoft Excel (Intermediate)',
    issuer: 'Karirnex · PT Ebiz Karisma Internasional',
    date: 'Jun 2026',
    credentialId: '1927/B-13/KBT.EXCEL.8/KRX/VI/2026',
    skills: ['Microsoft Excel', 'Data Analysis'],
    credentialUrl: '/certificates/Fadil%20Rafliansyah%20-%20Sertifikat%20Excel%20Batch%208.pdf',
    thumbnailUrl: '/certificates/thumbs/karirnex-excel.webp',
  },
  {
    title: 'Bootcamp Data Analyst (Intermediate)',
    issuer: 'Karirnex · PT Ebiz Karisma Internasional',
    date: 'Jul 2026',
    credentialId: '1405/B-17/KBT.DA.6/KRX/VII/2026',
    skills: ['Data Analysis', 'Microsoft Excel', 'SQL', 'Google BigQuery', 'Python', 'Looker Studio'],
    credentialUrl: '/certificates/Karirnex%20-%20Fadil%20Rafliansyah%20-%20Sertifikat%20Data%20Analyst%20Batch%206%20(1).pdf',
    thumbnailUrl: '/certificates/thumbs/karirnex-data-analyst.svg',
  },
  {
    title: 'DigiHack 2025: AI for Good',
    issuer: 'Digistar Club · Telkom Indonesia',
    date: 'Agu–Okt 2025',
    credentialId: '1447/CC-TELU/DigiClub/X/2025',
    skills: ['Artificial Intelligence', 'Hackathon'],
    credentialUrl: '/certificates/digihack-2025.pdf',
  },
  {
    title: 'Web Development Basics',
    issuer: 'IBM SkillsBuild',
    date: 'Mei 2025',
    credentialId: 'MDLPT-268',
    skills: ['Web Development', 'HTML/CSS/JS'],
    credentialUrl: '/certificates/ibm-web-development.pdf',
  },
  {
    title: 'Memulai Pemrograman dengan Python',
    issuer: 'Dicoding Indonesia',
    date: 'Jun 2024',
    credentialId: 'KEXL1MEM4XG2',
    skills: ['Python', 'Programming Fundamentals'],
    credentialUrl: '/certificates/dicoding-python.pdf',
  },
];

/** First-page preview rendered from the PDF: /certificates/x.pdf -> /certificates/thumbs/x.webp */
const thumbOf = (cert: Certification) =>
  cert.thumbnailUrl ?? cert.credentialUrl?.replace('/certificates/', '/certificates/thumbs/').replace(/\.pdf$/i, '.webp');

/* The whole certificate (PDF), over the page. */
const Viewer: React.FC<{ cert: Certification; onClose: () => void }> = ({ cert, onClose }) => {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      before?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  return createPortal(
    <div className="cw-back" onClick={onClose}>
      <div className="cw-view" role="dialog" aria-modal="true" aria-label={cert.title} onClick={(event) => event.stopPropagation()}>
        <header>
          <div>
            <h3>{cert.title}</h3>
            <p>{cert.issuer.replace(' · ', ', ')}, {cert.date}{cert.credentialId ? `. Nomor ${cert.credentialId}` : ''}</p>
          </div>
          <a href={cert.credentialUrl} target="_blank" rel="noopener noreferrer">Buka di tab baru</a>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Tutup sertifikat"><X aria-hidden="true" /></button>
        </header>
        <iframe src={cert.credentialUrl} title={cert.title} />
      </div>
    </div>,
    document.body,
  );
};

/* A private gallery: every certificate framed in brass, each under its own picture lamp.
   The lamps go on one after another as the wall comes into view. */
const CertificationsSection: React.FC = () => {
  const wallRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<Certification | null>(null);

  useEffect(() => {
    const wall = wallRef.current;
    if (!wall) return undefined;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-lit');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.35 });
    Array.from(wall.children).forEach((item) => io.observe(item));
    return () => io.disconnect();
  }, []);

  return (
    <section id="certifications" className="cw relative z-10" aria-labelledby="cw-heading">
      <header className="pj-head">
        <h2 id="cw-heading" className="pj-title">Lisensi &amp; <span className="pj-title-b">Sertifikasi</span></h2>
      </header>
      <ul ref={wallRef} className="cw-wall">
        {CERTIFICATES.map((cert, i) => (
          <li key={cert.credentialId} style={{ '--i': i % 4 } as React.CSSProperties}>
            <button type="button" onClick={() => setOpen(cert)} aria-label={`Buka sertifikat ${cert.title}`}>
              <span className="cw-lamp" />
              <span className="cw-frame"><img src={thumbOf(cert)} alt="" loading="lazy" decoding="async" draggable={false} /></span>
              <span className="cw-plate">{cert.title}</span>
              <span className="cw-from">{cert.issuer.replace(' · ', ', ')}, {cert.date}</span>
            </button>
          </li>
        ))}
      </ul>
      {open && <Viewer cert={open} onClose={() => setOpen(null)} />}
    </section>
  );
};

export default CertificationsSection;
