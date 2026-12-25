import React from 'react';
import './TechStackMarquee.css';

// SVG icon components for major tech stack
const techStackIcons = {
  SQL: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="36" height="36">
      <path d="M4.5 7.5h15v9h-15z" stroke="currentColor" strokeWidth="1.5" fill="none"/>
      <path d="M4.5 7.5L12 3l7.5 4.5M4.5 16.5L12 21l7.5-4.5"/>
      <text x="12" y="14" fontSize="6" fontWeight="bold" textAnchor="middle" fill="currentColor">SQL</text>
    </svg>
  ),
  
  HTML_CSS: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="36" height="36">
      <path d="M4 2h16l-1.5 17L12 22l-6.5-3L4 2z" fill="none" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M7 8h10M8 12h8M9 16h6"/>
      <text x="12" y="10" fontSize="4" fontWeight="bold" textAnchor="middle" fill="currentColor">HTML</text>
      <text x="12" y="14" fontSize="4" fontWeight="bold" textAnchor="middle" fill="currentColor">CSS</text>
    </svg>
  ),

  ReactJS: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="36" height="36" strokeWidth="1.5">
      <circle cx="12" cy="12" r="2"/>
      <ellipse cx="12" cy="12" rx="9" ry="3.5"/>
      <ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(60 12 12)"/>
      <ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(120 12 12)"/>
    </svg>
  ),

  NextJS: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="36" height="36">
      <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.5"/>
      <text x="12" y="15" fontSize="8" fontWeight="bold" textAnchor="middle" fill="currentColor">N</text>
    </svg>
  ),

  VueJS: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="36" height="36">
      <path d="M2 4l10 16L22 4h-4l-6 10L6 4z" fill="none" stroke="currentColor" strokeWidth="1.5"/>
      <text x="12" y="10" fontSize="6" fontWeight="bold" textAnchor="middle" fill="currentColor">Vue</text>
    </svg>
  ),

  TailwindCSS: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="36" height="36">
      <path d="M6 9c1-3 3-4.5 6-4.5 4.5 0 5.5 3 8 3.5-1.5-3-4.5-4.5-7.5-3.5S8 7 6 9zm6 6c-1 3-3 4.5-6 4.5-4.5 0-5.5-3-8-3.5 1.5 3 4.5 4.5 7.5 3.5S10.5 17 12 15z" fill="none" stroke="currentColor" strokeWidth="1.2"/>
    </svg>
  ),

  Laravel: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="36" height="36">
      <path d="M4 8l8-4 8 4v8l-8 4-8-4z" fill="none" stroke="currentColor" strokeWidth="1.5"/>
      <text x="12" y="14" fontSize="6" fontWeight="bold" textAnchor="middle" fill="currentColor">L</text>
    </svg>
  ),

  Oracle: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="36" height="36">
      <ellipse cx="12" cy="12" rx="10" ry="5" fill="none" stroke="currentColor" strokeWidth="1.5"/>
      <text x="12" y="14" fontSize="5" fontWeight="bold" textAnchor="middle" fill="currentColor">Oracle</text>
    </svg>
  ),

  Python: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="36" height="36">
      <path d="M8 4h8c2 0 3 1 3 3v4h-10v1h11v4c0 2-1 3-3 3h-8c-2 0-3-1-3-3v-4h10v-1h-11v-4c0-2 1-3 3-3z" fill="none" stroke="currentColor" strokeWidth="1.2"/>
      <circle cx="9" cy="7" r="1" fill="currentColor"/>
      <circle cx="15" cy="17" r="1" fill="currentColor"/>
    </svg>
  ),

  FastAPI: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="36" height="36">
      <path d="M12 2l3 7h7l-5.5 4 2 7-6.5-5-6.5 5 2-7L2 9h7z" fill="none" stroke="currentColor" strokeWidth="1.5"/>
      <text x="12" y="14" fontSize="4" fontWeight="bold" textAnchor="middle" fill="currentColor">Fast</text>
    </svg>
  ),

  TypeScript: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="36" height="36">
      <rect x="3" y="3" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5"/>
      <text x="12" y="15" fontSize="10" fontWeight="bold" textAnchor="middle" fill="currentColor">TS</text>
    </svg>
  ),

  MySQL: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="36" height="36">
      <circle cx="8" cy="12" r="6" fill="none" stroke="currentColor" strokeWidth="1.5"/>
      <circle cx="16" cy="12" r="6" fill="none" stroke="currentColor" strokeWidth="1.5"/>
      <text x="12" y="14" fontSize="4" fontWeight="bold" textAnchor="middle" fill="currentColor">MySQL</text>
    </svg>
  ),

  Git: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="36" height="36">
      <path d="M21.5 11.5l-9-9-9 9 9 9z" fill="none" stroke="currentColor" strokeWidth="1.5"/>
      <circle cx="12" cy="8" r="1.5" fill="currentColor"/>
      <circle cx="8" cy="12" r="1.5" fill="currentColor"/>
      <circle cx="16" cy="12" r="1.5" fill="currentColor"/>
      <circle cx="12" cy="16" r="1.5" fill="currentColor"/>
    </svg>
  ),

  Figma: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="36" height="36">
      <circle cx="9" cy="6" r="3" fill="none" stroke="currentColor" strokeWidth="1.5"/>
      <circle cx="15" cy="6" r="3" fill="none" stroke="currentColor" strokeWidth="1.5"/>
      <circle cx="15" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.5"/>
      <circle cx="9" cy="18" r="3" fill="none" stroke="currentColor" strokeWidth="1.5"/>
      <rect x="6" y="9" width="6" height="6" rx="3" fill="none" stroke="currentColor" strokeWidth="1.5"/>
    </svg>
  ),

  Docker: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="36" height="36">
      <rect x="3" y="10" width="3" height="3" fill="none" stroke="currentColor" strokeWidth="1"/>
      <rect x="7" y="10" width="3" height="3" fill="none" stroke="currentColor" strokeWidth="1"/>
      <rect x="11" y="10" width="3" height="3" fill="none" stroke="currentColor" strokeWidth="1"/>
      <rect x="7" y="6" width="3" height="3" fill="none" stroke="currentColor" strokeWidth="1"/>
      <path d="M15 10h6c0 3-2 5-4 5h-13c-2 0-4-2-4-5h15z" fill="none" stroke="currentColor" strokeWidth="1.2"/>
    </svg>
  ),

  ThreeJS: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="36" height="36">
      <path d="M3 4l9 5.2 9-5.2-9-5.2z" fill="none" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M3 4v12l9 5.2 9-5.2V4"/>
      <path d="M12 9.2v12"/>
      <text x="12" y="14" fontSize="5" fontWeight="bold" textAnchor="middle" fill="currentColor">3D</text>
    </svg>
  ),
};

interface TechItem {
  name: string;
  icon: keyof typeof techStackIcons;
}

const techStack: TechItem[] = [
  { name: 'SQL', icon: 'SQL' },
  { name: 'HTML & CSS', icon: 'HTML_CSS' },
  { name: 'React.js', icon: 'ReactJS' },
  { name: 'Next.js', icon: 'NextJS' },
  { name: 'Vue.js', icon: 'VueJS' },
  { name: 'Tailwind CSS', icon: 'TailwindCSS' },
  { name: 'Laravel', icon: 'Laravel' },
  { name: 'Oracle Database', icon: 'Oracle' },
  { name: 'Python', icon: 'Python' },
  { name: 'FastAPI', icon: 'FastAPI' },
  { name: 'TypeScript', icon: 'TypeScript' },
  { name: 'MySQL', icon: 'MySQL' },
  { name: 'Git', icon: 'Git' },
  { name: 'Figma', icon: 'Figma' },
  { name: 'Docker', icon: 'Docker' },
  { name: 'Three.js', icon: 'ThreeJS' },
];

const TechStackMarquee: React.FC = () => {
  // Duplicate array for seamless infinite loop
  const duplicatedStack = [...techStack, ...techStack];

  return (
    <div className="tech-marquee">
      <div className="tech-marquee-track">
        {duplicatedStack.map((tech, index) => {
          const IconComponent = techStackIcons[tech.icon];
          return (
            <div key={`${tech.name}-${index}`} className="tech-card">
              <div className="tech-icon">
                <IconComponent />
              </div>
              <div className="tech-name">{tech.name}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TechStackMarquee;
