import { useEffect, useState } from 'react';
import builtIn from '../../../learning.json';

type Entry = { title: string; when?: string; text?: string; link?: string };

/** Reads learning.json from the live site, so editing that file is enough: no rebuild needed. */
export default function Learning() {
  const [entries, setEntries] = useState<Entry[]>(builtIn);

  useEffect(() => {
    fetch('learning.json', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((list) => { if (Array.isArray(list)) setEntries(list.filter((e) => typeof e?.title === 'string' && e.title)); })
      .catch((error) => console.warn('learning.json could not be read, so the last built list is shown.', error));
  }, []);

  return (
    <section id="learning" className="tint">
      <div className="wrap">
        <h2>Learning</h2>
        {entries.length === 0 && <p className="muted">Coming soon.</p>}
        <ul className="learning">
          {entries.map((e, i) => (
            <li key={i}>
              {e.when && <p className="muted">{e.when}</p>}
              <h3>{e.link && /^https?:/.test(e.link) ? <a href={e.link}>{e.title}</a> : e.title}</h3>
              {e.text && <p>{e.text}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
