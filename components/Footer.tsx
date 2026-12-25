import React from 'react';
import './Footer.css';

/* The header's thread, coming back: it closes the circuit at the button that leads to the top. */
const Footer: React.FC = () => (
  <footer className="ft">
    <p><b>Fadil <em>Rafliansyah</em></b> &copy; {new Date().getFullYear()}</p>
    <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Kembali ke atas</button>
  </footer>
);

export default Footer;
