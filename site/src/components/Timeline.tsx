import { useLayoutEffect, useRef, useState } from 'react';
import { history, type Lane } from '../content';

const LANES: [Lane, string][] = [['work', 'Work'], ['study', 'Study'], ['projects', 'Projects']];
const laneClass = (lane: Lane) => (lane === 'projects' ? 'projects-lane' : lane);
const DOT = 13; // distance from the top of a row to its dot
const BEND = 40; // height of the curve where a line changes lane

/** Career history drawn like a Git graph: newest at the top, one lane per kind of work. */
export default function Timeline() {
  const list = useRef<HTMLOListElement>(null);
  const [rows, setRows] = useState<number[]>([]);
  const [gap, setGap] = useState(32);
  const [focus, setFocus] = useState<Lane | ''>('');

  // Row heights depend on how the text wraps, so measure them.
  useLayoutEffect(() => {
    const el = list.current!;
    const measure = () => {
      setRows([...el.children].map((li) => (li as HTMLElement).offsetTop + DOT));
      setGap(parseFloat(getComputedStyle(el).paddingLeft) > 100 ? 32 : 22);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const x = (lane: Lane) => 10 + LANES.findIndex(([id]) => id === lane) * gap;
  const y = (id: string) => rows[history.findIndex((h) => h.id === id)];
  const line = (lane: Lane, from: string, to: string) => `M${x(lane)} ${y(from)}V${y(to)}`;
  // Runs up one lane, then bends into the other just as it reaches `to`.
  const bend = (a: Lane, b: Lane, from: string, to: string) => {
    const end = y(to), start = end + BEND;
    return `M${x(a)} ${y(from)}V${start}C${x(a)} ${start - BEND / 2} ${x(b)} ${end + BEND / 2} ${x(b)} ${end}`;
  };

  const paths: [Lane, string][] = rows.length ? [
    ['projects', bend('study', 'projects', 'start', 'weather')],
    ['projects', line('projects', 'weather', 'frenz')],
    ['projects', bend('projects', 'study', 'frenz', 'graduated')],
    ['projects', bend('study', 'projects', 'masters', 'carepets')],
    ['study', bend('study', 'work', 'graduated', 'accenture')],
    ['study', bend('work', 'study', 'accenture', 'masters')],
    ['study', line('study', 'start', 'graduated')],
    ['study', line('study', 'masters', 'now')],
    ['work', line('work', 'accenture', 'now')],
  ] : [];
  const dim = (on: boolean) => (focus && !on ? ' dim' : '');

  return (
    <section id="history">
      <div className="wrap">
        <h2>Career history</h2>
        <div className="filters" role="group" aria-label="Highlight a branch">
          {LANES.map(([id, label]) => (
            <button key={id} className={laneClass(id)} aria-pressed={focus === id} onClick={() => setFocus(focus === id ? '' : id)}>
              <span className="key" />{label}
            </button>
          ))}
        </div>
        <div className="graph">
          <svg width={gap * 2 + 20} height={rows.length ? rows[rows.length - 1] + 10 : 0} aria-hidden="true">
            {paths.map(([lane, d], i) => <path key={i} d={d} pathLength={1} className={laneClass(lane) + dim(focus === lane)} />)}
            {rows.length > 0 && history.flatMap((h) => h.lanes.map((lane) => (
              <circle key={h.id + lane} cx={x(lane)} cy={y(h.id)} r={7} className={laneClass(lane) + (h.id === 'now' ? ' open' : '') + dim(focus === lane)} />
            )))}
          </svg>
          <ol ref={list}>
            {history.map((h) => (
              <li key={h.id} className={dim(h.lanes.includes(focus as Lane)).trim()}>
                <p className="when">{h.when}</p>
                <div>
                  <h3>{h.title}</h3>
                  <p className="muted">{h.where}</p>
                  <code>{h.commit}</code>
                  {h.text && <p>{h.text}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
