import { useEffect, useState } from 'react';
import { nav } from '../content';
import type { Mode } from '../App';

export default function Navigation({ mode, onModeChange }: { mode: Mode; onModeChange: () => void }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(scrollY > 40);
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      const passed = nav.filter(([, id]) => document.getElementById(id)!.getBoundingClientRect().top < 160);
      setActive(atEnd ? nav[nav.length - 1][1] : passed.length ? passed[passed.length - 1][1] : '');
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('keydown', onKey);
    return () => { removeEventListener('scroll', onScroll); removeEventListener('keydown', onKey); };
  }, []);

  return (
    <nav className={`nav${scrolled || open ? ' solid' : ''}`} aria-label="Main">
      <div className="wrap nav-row">
        <a className="brand" href="#top" onClick={() => setOpen(false)}>Benjamin Chan</a>
        <div id="menu" className={`nav-links${open ? ' open' : ''}`}>
          {nav.map(([label, id]) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? 'true' : undefined} onClick={() => setOpen(false)}>{label}</a>
          ))}
        </div>
        <button className="icon" onClick={onModeChange} aria-label={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {mode === 'dark'
              ? <><circle cx="12" cy="12" r="4.5" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></>
              : <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />}
          </svg>
        </button>
        <button className="icon menu-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu" aria-label="Menu">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={open ? 'M5 5l14 14M19 5L5 19' : 'M3 7h18M3 12h18M3 17h18'} /></svg>
        </button>
      </div>
    </nav>
  );
}
