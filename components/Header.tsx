import React, { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import './Header.css';

const navItems = [
  { href: '#about', label: 'Tentang' },
  { href: '#education', label: 'Pendidikan' },
  { href: '#experience', label: 'Pengalaman' },
  { href: '#certifications', label: 'Sertifikasi' },
  { href: '#projects', label: 'Proyek' },
  { href: '#skills', label: 'Keahlian' },
  { href: '#publications', label: 'Publikasi' },
  { href: '#contact', label: 'Kontak' },
];

/* Symmetrical, like the hero below it: the monogram in the middle, four links on either side.
   The ring around the monogram fills as the page is read; a line of light glides to the current section. */
const Header: React.FC = () => {
  const barRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1); // index in navItems, -1 = hero
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.35;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      let at = -1;
      navItems.forEach(({ href }, i) => { if ((document.querySelector(href)?.getBoundingClientRect().top ?? Infinity) <= line) at = i; });
      if (max > 0 && max - window.scrollY < 4) at = navItems.length - 1;
      setActive(at);
      setSolid(window.scrollY > 24);
      barRef.current?.style.setProperty('--read', (max > 0 ? Math.min(1, window.scrollY / max) : 0).toFixed(4));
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
  }, []);

  /* Put the line of light under the current link. */
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return undefined;
    const place = () => {
      const link = bar.querySelector<HTMLElement>('[aria-current]');
      bar.style.setProperty('--on', link?.offsetWidth ? '1' : '0');
      if (!link?.offsetWidth) return;
      const x = link.getBoundingClientRect().left - bar.getBoundingClientRect().left;
      bar.style.setProperty('--lx', `${x.toFixed(1)}px`);
      bar.style.setProperty('--lw', `${link.offsetWidth}`);
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(bar);
    document.fonts?.ready.then(place);
    return () => ro.disconnect();
  }, [active]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const go = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault();
    setOpen(false);
    document.body.style.overflow = '';
    if (href === '#hero') window.scrollTo({ top: 0, behavior: 'smooth' });
    else document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  };

  const links = navItems.map(({ href, label }, i) => (
    <a key={href} href={href} onClick={(event) => go(event, href)} aria-current={i === active ? 'location' : undefined}>{label}</a>
  ));

  return (
    <>
      <header className={`hd${solid || open ? ' is-solid' : ''}`}>
        <div ref={barRef} className="hd-bar">
          <a href="#contact" onClick={(event) => go(event, '#contact')} className="hd-contact">Kontak</a>
          <nav className="hd-nav" aria-label="Navigasi utama">
            <div>{links.slice(0, 4)}</div>
            <a href="#hero" onClick={(event) => go(event, '#hero')} className="hd-brand" aria-label="Fadil Rafliansyah, ke awal halaman">
              <svg viewBox="0 0 60 60" aria-hidden="true">
                <circle cx="30" cy="30" r="28" />
                <circle cx="30" cy="30" r="28" pathLength={1} className="is-read" />
              </svg>
              <span aria-hidden="true">F<em>R</em></span>
            </a>
            <div>{links.slice(4)}</div>
          </nav>
          <button type="button" className="hd-menu" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="hd-sheet" aria-label={open ? 'Tutup menu' : 'Buka menu'}>
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
          <i className="hd-light" aria-hidden="true" />
        </div>
      </header>
      {open && <nav id="hd-sheet" className="hd-sheet" aria-label="Menu">{links}</nav>}
    </>
  );
};

export default Header;
