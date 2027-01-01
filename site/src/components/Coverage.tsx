import { useState, type PointerEvent } from 'react';
import coverage from '../data/coverage.json';
import { links } from '../content';

const ECONOMIES = 217;
const SCALE = [[28, 12, 54], [124, 58, 237], [255, 255, 255]]; // none, half, every economy
const shade = (n: number) => {
  const t = (n / ECONOMIES) * 2, i = Math.min(1, Math.floor(t));
  return `rgb(${SCALE[i].map((v, k) => Math.round(v + (SCALE[i + 1][k] - v) * (t - i))).join(',')})`;
};

/** Map of how many economies reported each indicator in each year. */
export default function Coverage() {
  const [pick, setPick] = useState({ i: coverage.findIndex((c) => c.name.startsWith('Electric power')), y: 9 });
  const { name, reported } = coverage[pick.i];

  const onPointer = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const at = (pos: number, size: number, n: number) => Math.min(n - 1, Math.max(0, Math.floor((pos / size) * n)));
    const i = at(e.clientX - box.left, box.width, coverage.length);
    const y = at(e.clientY - box.top, box.height, 10);
    if (i !== pick.i || y !== pick.y) setPick({ i, y });
  };

  return (
    <figure className="coverage">
      <div className="map">
        <div className="years" aria-hidden="true">{reported.map((_, y) => <span key={y} className={y === pick.y ? 'on' : ''}>{2015 + y}</span>)}</div>
        <div className="cells" onPointerMove={onPointer} onPointerDown={onPointer} role="img"
          aria-label="Coverage of 52 World Bank indicators from 2015 to 2024. Most are well covered until 2022, and mostly empty in 2024. Use the controls below to read any value.">
          {reported.map((_, y) => (
            <div className="cell-row" key={y} style={{ animationDelay: `${y * 60}ms` }}>
              {coverage.map((c, i) => (
                <i key={i} className={i === pick.i && y === pick.y ? 'on' : undefined} style={{ background: shade(c.reported[y]) }} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="reader">
        <p className="reading" aria-live="polite">
          <strong>{reported[pick.y]} of {ECONOMIES}</strong> economies reported this in {2015 + pick.y}
        </p>
        <label>Indicator
          <select id="indicator" value={pick.i} onChange={(e) => setPick({ ...pick, i: +e.target.value })} title={name}>
            {coverage.map((c, i) => <option key={i} value={i}>{c.name}</option>)}
          </select>
        </label>
        <label>Year
          <select id="year" value={pick.y} onChange={(e) => setPick({ ...pick, y: +e.target.value })}>
            {reported.map((_, y) => <option key={y} value={y}>{2015 + y}</option>)}
          </select>
        </label>
      </div>
      <figcaption>
        Each column is a World Bank indicator and each row is a year. White means every economy reported a value and dark
        purple means none did. There are 112,840 values in total. <a href={links.dataset}>See the data</a>
      </figcaption>
    </figure>
  );
}
