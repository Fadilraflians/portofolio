import React from 'react';
import { Database } from 'lucide-react';
import { brandIcons } from './brandIcons';
import type { BrandSlug } from './brandIcons';
import './LogoLoop.css';

export const BrandLogo: React.FC<{ slug: BrandSlug }> = ({ slug }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={brandIcons[slug].path} /></svg>
);

const slugs: BrandSlug[] = [
  'python', 'tensorflow', 'keras', 'fastapi', 'streamlit', 'react', 'nextdotjs', 'typescript', 'vuedotjs',
  'tailwindcss', 'threedotjs', 'laravel', 'php', 'mysql', 'docker', 'git', 'linux', 'figma',
];

/* Near-black brand colours disappear on this page, so those light up white instead. */
const hoverColor = (hex: string) => (parseInt(hex, 16) < 0x202020 ? '#ffffff' : `#${hex}`);

/* Logo Loop (React Bits pattern): one quiet strip, each logo takes its brand colour on hover. */
const LogoLoop: React.FC = () => (
  <div className="ll">
    <div className="ll-track">
      {[0, 1].map((copy) => (
        <ul key={copy} className="ll-set" aria-hidden={copy === 1}>
          {slugs.map((slug) => (
            <li key={slug} style={{ '--brand': hoverColor(brandIcons[slug].hex) } as React.CSSProperties}>
              <BrandLogo slug={slug} />
              <span>{brandIcons[slug].title}</span>
            </li>
          ))}
          <li style={{ '--brand': '#f80000' } as React.CSSProperties}>
            <Database aria-hidden="true" />
            <span>Oracle Database</span>
          </li>
        </ul>
      ))}
    </div>
  </div>
);

export default LogoLoop;
