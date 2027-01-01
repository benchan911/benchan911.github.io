import { useEffect, useRef, useState } from 'react';
import { career, now, type Lane } from '../content';

const X: Record<Lane, number> = { work: 12, study: 68 };
const ROW = 72; // matches the row height of .graph in index.css
const ROWS = career.length + 1; // the first row is "Now"
const y = (id: string) => (career.findIndex((c) => c.id === id) + 1.5) * ROW;
const NOW = ROW / 2;

// Runs up one lane, then bends into the other just as it reaches `to`.
const bend = (a: Lane, b: Lane, from: string, to: string) => {
  const end = y(to), start = end + 48;
  return `M${X[a]} ${y(from)}V${start}C${X[a]} ${start - 24} ${X[b]} ${end + 24} ${X[b]} ${end}`;
};
const PATHS: [Lane, string][] = [
  ['study', bend('study', 'work', 'graduated', 'accenture')],
  ['study', bend('work', 'study', 'accenture', 'masters')],
  ['study', `M${X.study} ${y('start')}V${y('graduated')}`],
  ['study', `M${X.study} ${y('masters')}V${NOW}`],
  ['work', `M${X.work} ${y('accenture')}V${NOW}`],
];

/** One side of the chart: swipe, or use the arrows or the chart, to change entry. */
function Carousel({ lane, name, index, go }: { lane: Lane; name: string; index: number; go: (index: number) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const settle = useRef(0);
  const entries = career.filter((c) => c.lane === lane);

  useEffect(() => {
    const el = track.current!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: index * el.clientWidth, behavior: still ? 'auto' : 'smooth' });
  }, [index]);
  useEffect(() => () => clearTimeout(settle.current), []);

  // After a swipe, report the entry it came to rest on.
  const onScroll = () => {
    clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      const el = track.current!;
      go(Math.round(el.scrollLeft / el.clientWidth));
    }, 140);
  };
  const arrow = (to: number, label: string, d: string) => {
    const off = to < 0 || to >= entries.length;
    return (
      <button aria-label={`${label} ${name.toLowerCase()} entry`} aria-disabled={off} onClick={() => !off && go(to)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
      </button>
    );
  };

  return (
    <div className={`carousel ${lane}`} role="group" aria-roledescription="carousel" aria-label={name}>
      <h3><span className="key" />{name}</h3>
      <div className="track" ref={track} onScroll={onScroll}>
        {entries.map((c, i) => (
          <div key={c.id} aria-hidden={i !== index}>
            <p>{c.when}</p>
            <h4>{c.title}</h4>
            <p className="muted">{c.where}</p>
            <code>{c.commit}</code>
            {c.text && <p>{c.text}</p>}
          </div>
        ))}
      </div>
      <div className="steps">
        {arrow(index - 1, 'Previous', 'M15 5l-7 7 7 7')}
        <span role="status">{index + 1} of {entries.length}</span>
        {arrow(index + 1, 'Next', 'M9 5l7 7-7 7')}
      </div>
    </div>
  );
}

/** Career drawn like a Git graph, newest at the top: work on the left, study on the right. */
export default function Timeline() {
  const [at, setAt] = useState<Record<Lane, number>>({ work: 0, study: 0 });
  const go = (lane: Lane) => (index: number) => setAt((old) => (old[lane] === index ? old : { ...old, [lane]: index }));
  const place = (c: (typeof career)[number]) => career.filter((o) => o.lane === c.lane).indexOf(c);

  return (
    <section id="career">
      <div className="wrap">
        <h2>Career</h2>
        <p className="status">{now}</p>
        <div className="career">
          <Carousel lane="work" name="Work" index={at.work} go={go('work')} />
          <Chart at={at} pick={(c) => go(c.lane)(place(c))} place={place} />
          <Carousel lane="study" name="Study" index={at.study} go={go('study')} />
        </div>
      </div>
    </section>
  );
}

type Entry = (typeof career)[number];

function Chart({ at, pick, place }: { at: Record<Lane, number>; pick: (c: Entry) => void; place: (c: Entry) => number }) {
  const on = (c: Entry) => at[c.lane] === place(c);
  return (
    <div className="graph" role="group" aria-label="Career chart, newest first">
      <svg width={80} height={ROWS * ROW} aria-hidden="true">
        {PATHS.map(([lane, d], i) => <path key={i} d={d} pathLength={1} className={lane} />)}
        <circle className="work open" cx={X.work} cy={NOW} r={7} />
        <circle className="study open" cx={X.study} cy={NOW} r={7} />
        <text x={40} y={NOW + 5}>Now</text>
        {career.map((c) => (
          <circle key={c.id} className={c.lane + (on(c) ? ' on' : '')} cx={X[c.lane]} cy={y(c.id)} r={on(c) ? 10 : 7} onClick={() => pick(c)} />
        ))}
      </svg>
      {career.map((c, i) => (
        <button key={c.id} className={c.lane} style={{ gridRow: i + 2 }} aria-pressed={on(c)} onClick={() => pick(c)}>
          <strong>{c.label}</strong>{c.when}
        </button>
      ))}
    </div>
  );
}
