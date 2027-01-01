import { useState } from 'react';
import { links } from '../content';
import SocialIcons from './SocialIcons';


export default function Contact() {
  const [status, setStatus] = useState('');
  const copy = async () => {
    try { await navigator.clipboard.writeText(links.email); setStatus('Email address copied'); }
    catch { setStatus('Couldn’t copy. Select the address instead.'); }
    setTimeout(() => setStatus(''), 2500);
  };
  return (
    <footer id="contact">
      <div className="wrap">
        <div>
          <h2>Get in touch</h2>
          <a className="email" href={`mailto:${links.email}`}>{links.email}</a>
        </div>
        <div className="icons">
          <span role="status">{status}</span>
          <button onClick={copy} aria-label="Copy email address" title="Copy email address">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="outline"><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15H4V4h11v1" /></svg>
          </button>
          <SocialIcons />
        </div>
      </div>
    </footer>
  );
}
