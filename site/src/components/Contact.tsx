import { useState } from 'react';
import { links } from '../content';

export default function Contact() {
  const [status, setStatus] = useState('Copy address');
  const copy = async () => {
    try { await navigator.clipboard.writeText(links.email); setStatus('Copied'); }
    catch { setStatus('Select the address to copy it'); }
    setTimeout(() => setStatus('Copy address'), 2500);
  };
  return (
    <footer id="contact">
      <div className="wrap">
        <div>
          <h2>Get in touch</h2>
          <a className="email" href={`mailto:${links.email}`}>{links.email}</a>
        </div>
        <div className="buttons">
          <button className="button primary" onClick={copy} aria-live="polite">{status}</button>
          <a className="button" href={links.linkedin}>LinkedIn</a>
          <a className="button" href={links.github}>GitHub</a>
        </div>
      </div>
    </footer>
  );
}
