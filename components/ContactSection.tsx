import React, { useEffect, useRef, useState } from 'react';
import './SectionHead.css';
import './ContactSection.css';

const CONTACT_EMAIL = 'rafli.fadil003@gmail.com';
// Default transport: FormSubmit (formsubmit.co), no key needed; needs a one-time email activation.
// If VITE_WEB3FORMS_KEY is set, Web3Forms is used instead.
const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY;
const FORMSUBMIT_URL = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;

const channels = [
  { name: 'Email', value: CONTACT_EMAIL, url: `mailto:${CONTACT_EMAIL}` },
  { name: 'WhatsApp', value: '+62 858-3432-4366', url: 'https://wa.me/6285834324366' },
  { name: 'GitHub', value: 'fadilrafliansyah', url: 'https://github.com/fadilrafliansyah' },
  { name: 'LinkedIn', value: 'fadilrafliansyah', url: 'https://linkedin.com/in/fadilrafliansyah' },
];

/* Gold threads from every channel into the legs of the message chip. */
const useThreads = () => {
  const gridRef = useRef<HTMLDivElement>(null);
  const [paths, setPaths] = useState<string[]>([]);
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return undefined;
    const route = () => {
      const box = grid.getBoundingClientRect();
      const chip = grid.querySelector<HTMLElement>('.ct-chip')?.getBoundingClientRect();
      const rows = Array.from(grid.querySelectorAll<HTMLElement>('.ct-channels a')).map((a) => a.getBoundingClientRect());
      if (!chip || rows.some((row) => chip.left - row.right < 90)) { setPaths([]); return; }
      const end = chip.left - box.left - 11;
      const mid = chip.top - box.top + chip.height / 2;
      setPaths(rows.map((row, i) => {
        const y = row.top - box.top + row.height / 2;
        const leg = mid + (i - (rows.length - 1) / 2) * 27; // the legs are 27px apart, see .ct-chip::before
        const dy = leg - y;
        return `M${row.right - box.left + 24} ${y}H${end - 34 - Math.abs(dy)}l${Math.abs(dy)} ${dy}H${end}`;
      }));
    };
    const ro = new ResizeObserver(route);
    ro.observe(grid);
    grid.querySelectorAll('.ct-chip').forEach((el) => ro.observe(el));
    document.fonts?.ready.then(route);
    return () => ro.disconnect();
  }, []);
  return { gridRef, paths };
};

type Status = 'idle' | 'sending' | 'success' | 'error';

const ContactSection: React.FC = () => {
  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const { gridRef, paths } = useThreads();

  const buildMailto = (name: string, email: string, message: string) =>
    `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Pesan dari portofolio: ${name}`)}&body=${encodeURIComponent(
      `Nama: ${name}\nEmail: ${email}\n\n${message}`,
    )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;

    const name = formState.name.trim();
    const email = formState.email.trim();
    const message = formState.message.trim();
    if (!name || !email || !message) return;

    // Hidden field only bots fill in: pretend it worked, send nothing
    if (honeypot) {
      setStatus('success');
      return;
    }

    setStatus('sending');
    setErrorMsg('');
    try {
      const subject = `Pesan baru dari portofolio - ${name}`;
      const res = await fetch(WEB3FORMS_KEY ? 'https://api.web3forms.com/submit' : FORMSUBMIT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(
          WEB3FORMS_KEY
            ? { access_key: WEB3FORMS_KEY, subject, from_name: 'Portofolio Fadil', name, email, message }
            : { _subject: subject, _captcha: 'false', _template: 'table', name, email, message },
        ),
      });
      const data = (await res.json().catch(() => null)) as { success?: boolean | string; message?: string } | null;
      // FormSubmit returns success as the string "true"/"false"
      const ok = data?.success === true || data?.success === 'true';
      if (!res.ok || !ok) throw new Error(data?.message || 'Pesan gagal dikirim.');
      setFormState({ name: '', email: '', message: '' });
      setStatus('success');
    } catch (err) {
      setErrorMsg(
        err instanceof TypeError
          ? 'Koneksi bermasalah. Periksa internet Anda lalu coba lagi.'
          : err instanceof Error
            ? err.message
            : 'Pesan gagal dikirim.',
      );
      setStatus('error');
    }
  };

  // the current in the threads follows how much of the message is written
  const written = status === 'success' || status === 'sending' ? 3 : Object.values(formState).filter((v) => v.trim()).length;
  const field = (key: keyof typeof formState) => ({
    id: `ct-${key}`,
    name: key,
    required: true,
    value: formState[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setFormState({ ...formState, [key]: e.target.value }),
  });

  return (
    <section id="contact" className="ct relative z-10">
      <div ref={gridRef} className="ct-grid" style={{ '--written': written / 3 } as React.CSSProperties}>
        <svg className="ct-threads" aria-hidden="true">
          {paths.map((d, i) => <path key={i} d={d} />)}
          {paths.map((d, i) => <path key={`l${i}`} className="is-live" pathLength={1} d={d} style={{ transitionDelay: `${i * 70}ms` }} />)}
        </svg>

        <div className="ct-side">
          <h2 className="pj-title">Hubungi <span className="pj-title-b">Saya</span></h2>
          <p className="ct-lead">
            Berbasis di Jakarta. Terbuka untuk peluang kerja full-time maupun kontrak, dan kolaborasi di pengembangan
            software, AI, machine learning, computer vision, dan DevOps.
          </p>
          <address className="ct-channels">
            {channels.map((c) => (
              <a key={c.name} href={c.url} {...(c.name === 'Email' ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>
                <span>{c.name}</span>{c.value}
              </a>
            ))}
          </address>
        </div>

        <div className={`ct-chip${status === 'success' ? ' is-sent' : ''}`}>
          {status === 'success' ? (
            <div className="ct-sent" role="status">
              <svg viewBox="0 0 48 48" aria-hidden="true"><path pathLength={1} d="M13 25l8 8 15-17" /></svg>
              <h3>Pesan Anda terkirim</h3>
              <p>Terima kasih. Fadil akan membalas melalui email secepatnya.</p>
              <button type="button" onClick={() => setStatus('idle')}>Tulis pesan lain</button>
            </div>
          ) : (
            <form className="ct-form" onSubmit={handleSubmit}>
              {/* Honeypot: hidden from people, bots fill it */}
              <input
                type="text"
                name="botcheck"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
              />
              <h3>Halo Fadil,</h3>
              <div className="ct-line">
                <label htmlFor="ct-name">Nama saya</label>
                <input type="text" autoComplete="name" placeholder="nama lengkap" {...field('name')} />
              </div>
              <div className="ct-line">
                <label htmlFor="ct-email">Balas ke</label>
                <input type="email" autoComplete="email" placeholder="nama@perusahaan.com" {...field('email')} />
              </div>
              <div className="ct-line is-tall">
                <label htmlFor="ct-message">Saya ingin membicarakan</label>
                <textarea rows={4} placeholder="proyek, lowongan, atau ide kerja sama" {...field('message')} />
              </div>

              {status === 'error' && (
                <p role="alert" className="ct-error">
                  {errorMsg} Atau kirim langsung ke{' '}
                  <a href={buildMailto(formState.name.trim(), formState.email.trim(), formState.message.trim())}>{CONTACT_EMAIL}</a>.
                </p>
              )}

              <button type="submit" disabled={status === 'sending'} className="ct-send">
                {status === 'sending' ? 'Mengirim…' : 'Kirim pesan'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
