import React, { useEffect, useRef, useState } from 'react';
import SuitUp from './SuitUp';
import Float3D from './Float3D';
import './AboutSection.css';

const record = [
  { label: 'IPK, lulus Cum Laude', value: '3.66' },
  { label: 'Publikasi ilmiah, GEN-CITY dan JIKSTIK', value: '2' },
  { label: 'Sertifikasi IT & AI', value: '6+' },
  { label: 'Airport Application Intern, InJourney', value: '2025' },
];

const chapters = [
  {
    title: 'Industri',
    text: 'Mengembangkan Spacio, sistem reservasi ruang rapat pintar, saat magang di PT Angkasa Pura Indonesia (InJourney Airports), sekaligus mendukung integrasi TI bandara.',
  },
  {
    title: 'Perangkat lunak',
    text: 'Membangun RESTful API dengan FastAPI dan PHP di GDSC, serta menjadi Asisten Praktikum Sistem Operasi di Telkom University.',
  },
  {
    title: 'Organisasi',
    text: 'Pimpinan organisasi di Badan Perwakilan Mahasiswa (BPM HIMAIF) Telkom University.',
  },
];

const AboutSection: React.FC = () => {
  const [suited, setSuited] = useState(false);
  const behindRef = useRef<HTMLHeadingElement>(null);

  /* The figure stays on screen while the text scrolls: reaching "Di balik armor" takes the armour
     off, scrolling back up puts it on again. Only where both are visible side by side. */
  useEffect(() => {
    const behind = behindRef.current;
    if (!behind) return undefined;
    const wide = window.matchMedia('(min-width: 961px)');
    let was = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        // past the trigger line = the heading is on screen, or already above it
        const now = entry.isIntersecting || entry.boundingClientRect.top < 0;
        if (now === was) return;
        was = now;
        if (wide.matches) setSuited(!now);
      },
      { rootMargin: '0px 0px -30% 0px' },
    );
    io.observe(behind);
    return () => io.disconnect();
  }, []);

  return (
    <section id="about" className="ab relative z-10">
      <div className="ab-wall" aria-hidden="true" />

      <div className="ab-stage">
        <span className="ab-monogram" aria-hidden="true">FR</span>
        <Float3D className="ab-figure" max={9}>
          {/* hover / tap: nanotech reveal under the pointer; the reactor button suits up */}
          <div className="relative w-full h-full" role="img" aria-label="Fadil Rafliansyah memakai armor Iron Man bagian demi bagian">
            <SuitUp src="/fadil-hero.webp" armorSrc="/ironman-hero.webp" suited={suited} onFirstView={() => setSuited(true)} />
          </div>
        </Float3D>
      </div>

      <div className="ab-text">
        <div className="ab-intro">
          <h2>Tentang <em>Saya</em></h2>
          <p>
            Lulusan S1 Informatika Telkom University Bandung. Saya membangun aplikasi web modern, mengolah data
            untuk AI dan machine learning, dan menyusun arsitektur backend, dengan hasil dan ketepatan solusi
            sebagai ukurannya.
          </p>
          <div className="ab-seal">
            <button
              type="button"
              onClick={() => setSuited((v) => !v)}
              aria-label={suited ? 'Lepas armor Iron Man' : 'Pakai armor Iron Man'}
            >
              {/* arc reactor */}
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" aria-hidden="true">
                <circle cx="24" cy="24" r="20" strokeWidth="2" />
                <circle cx="24" cy="24" r="15" strokeWidth="5" strokeDasharray="6.4 3.02" />
                <circle cx="24" cy="24" r="10" strokeWidth="1.5" />
                <path d="M24 18.5 29.5 28h-11Z" fill="currentColor" strokeWidth="1" strokeLinejoin="round" />
              </svg>
            </button>
            <p><b>Fadil Rafliansyah, S.Kom</b>{suited ? 'Lepas armor' : 'Pakai armor'}</p>
          </div>
        </div>

        <div id="education" className="ab-behind">
          <h3 ref={behindRef}>Di balik armor</h3>
          <dl>
            {record.map((row) => (
              <div key={row.label}><dt>{row.label}</dt><i aria-hidden="true" /><dd>{row.value}</dd></div>
            ))}
          </dl>
          {chapters.map((c) => (
            <div key={c.title} className="ab-chapter">
              <h4>{c.title}</h4>
              <p>{c.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
