import { useState } from 'react';
import { projects, type Art } from '../content';

const tools = [...new Set(projects.flatMap((p) => p.tools))];
const groups: [number, number][][] = [
  [[60, 62], [92, 44], [104, 84], [72, 98]],
  [[188, 50], [222, 40], [232, 76], [200, 88], [170, 78]],
  [[118, 150], [152, 138], [166, 168], [130, 182]],
  [[252, 140], [284, 128], [290, 164], [258, 176], [272, 150]],
];
const fills = ['#ffffff', '#3fe8a8', '#b99bff', '#0e0818'];

function Picture({ art }: { art: Art }) {
  return (
    <svg viewBox="0 0 340 220" aria-hidden="true">
      <defs><linearGradient id={`sky-${art}`} x1="0" y1="1" x2="1" y2="0"><stop stopColor="#14082b" /><stop offset=".55" stopColor="#5b21b6" /><stop offset="1" stopColor="#9a5cff" /></linearGradient></defs>
      <rect width="340" height="220" fill={`url(#sky-${art})`} />
      {art === 'weather' && <>
        <circle cx="252" cy="62" r="34" fill="#3fe8a8" />
        <path d="M86 128a34 34 0 0 1 6-67 48 48 0 0 1 90-8 38 38 0 0 1 46 75z" fill="#fff" />
        <path d="M86 128h142a38 38 0 0 0 26-10H64a34 34 0 0 0 22 10z" fill="#d5c5ff" />
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} className="rain" style={{ animationDelay: `${i * -0.35}s` }} d={`M${98 + i * 25} 146l-9 26`} stroke="#b99bff" strokeWidth="6" strokeLinecap="round" />)}
        <path d="M0 196h340v24H0z" fill="#0e0818" />
      </>}
      {art === 'groups' && groups.map((g, k) => {
        const cx = g.reduce((s, p) => s + p[0], 0) / g.length, cy = g.reduce((s, p) => s + p[1], 0) / g.length;
        return <g key={k}>
          {g.map(([x, y], i) => <path key={i} d={`M${cx} ${cy}L${x} ${y}`} stroke="#b99bff" strokeWidth="2" />)}
          {g.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="10" fill={fills[k]} />)}
        </g>;
      })}
      {art === 'services' && <>
        {[50, 130, 210, 290].map((x) => <path key={x} d={`M170 62V88H${x}V150H170V176`} fill="none" stroke="#b99bff" strokeWidth="3" />)}
        <rect x="120" y="28" width="100" height="36" rx="4" fill="#3fe8a8" />
        {[50, 130, 210, 290].map((x) => <rect key={x} x={x - 30} y="98" width="60" height="38" rx="4" fill="#fff" />)}
        <path d="M130 172v20c0 7 18 12 40 12s40-5 40-12v-20z" fill="#d5c5ff" /><ellipse cx="170" cy="172" rx="40" ry="11" fill="#f3ecff" />
      </>}
    </svg>
  );
}

export default function Project() {
  const [tool, setTool] = useState('');
  const [open, setOpen] = useState('');
  return (
    <section id="projects">
      <div className="wrap">
        <h2>Projects</h2>
        {projects.length === 0 && <p className="muted">Coming soon.</p>}
        {projects.length > 0 && <div className="filters" role="group" aria-label="Filter projects by tool">
          <button aria-pressed={!tool} onClick={() => setTool('')}>All</button>
          {tools.map((t) => <button key={t} aria-pressed={tool === t} onClick={() => setTool(tool === t ? '' : t)}>{t}</button>)}
        </div>}
        <div className="projects">
          {projects.filter((p) => !tool || p.tools.includes(tool)).map((p) => (
            <article key={p.title}>
              <a className="picture" href={p.url} tabIndex={-1} aria-hidden="true"><Picture art={p.art} /></a>
              <h3><a href={p.url}>{p.title}</a></h3>
              <p className="muted">{p.meta}</p>
              <p>{p.summary}</p>
              <button className="more" aria-expanded={open === p.title} onClick={() => setOpen(open === p.title ? '' : p.title)}>
                {open === p.title ? 'Hide how it works' : 'How it works'}
              </button>
              {open === p.title && <ol>{p.steps.map((s) => <li key={s}>{s}</li>)}</ol>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
