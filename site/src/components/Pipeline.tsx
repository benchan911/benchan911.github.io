import { useState } from 'react';
import sample from '../data/sample.json';
import Coverage from './Coverage';

const YEARS = [2021, 2022, 2023, 2024];
const show = (v: string) => (v === '..' ? v : Number(v).toLocaleString('en', { maximumFractionDigits: 2 }));
const short = (s: string) => s.split(/[,(]/)[0].trim();

// The same steps the full pipeline will run, here on three real rows.
const long = sample.flatMap((r) => r.values.map((v, i) => ({ economy: r.code, indicator: short(r.indicator), year: YEARS[i], value: v, missing: v === '..' })));
const served = sample.map((r) => {
  const rows = long.filter((l) => l.indicator === short(r.indicator));
  const ok = rows.filter((l) => !l.missing);
  return { indicator: short(r.indicator), latest: ok[ok.length - 1], share: ok.length / rows.length };
});

const stages = [
  { name: 'Load', text: 'Keep the raw export unchanged. Each year is its own column, and “..” means missing.' },
  { name: 'Reshape', text: 'Turn year columns into one row per economy, indicator and year. The full file becomes 112,840 rows.' },
  { name: 'Test', text: 'Flag missing values instead of hiding them. The full file has 33,761.' },
  { name: 'Serve', text: 'Give a dashboard the latest real value, with its coverage beside it.' },
];

export default function Pipeline() {
  const [stage, setStage] = useState(0);
  return (
    <>
    <section id="pipeline" className="blue">
      <div className="wrap">
        <h2>30% of this World Bank data is missing</h2>
        <Coverage />
      </div>
    </section>
    <section className="tint">
      <div className="wrap">
        <div className="split-head">
          <h2>Next build: a World Bank data pipeline</h2>
          <p><strong>Planned, not built yet.</strong> Step through what it will do, using three real rows for Singapore.</p>
        </div>
        <div className="stages" role="group" aria-label="Pipeline steps">
          {stages.map((s, i) => (
            <button key={s.name} aria-pressed={i === stage} className={i <= stage ? 'done' : ''} onClick={() => setStage(i)}>{s.name}</button>
          ))}
        </div>
        <div className="stage" key={stage}>
          <div>
            <p>{stages[stage].text}</p>
            <button className="button next" onClick={() => setStage((stage + 1) % stages.length)}>
              {stage === stages.length - 1 ? 'Start again' : `Next: ${stages[stage + 1].name}`}
            </button>
          </div>
          <div className="scroll" tabIndex={0} role="region" aria-label={`${stages[stage].name} output`}>
            {stage === 0 && (
              <table>
                <thead><tr><th>Indicator</th>{YEARS.map((y) => <th key={y} className="num">{y}</th>)}</tr></thead>
                <tbody>{sample.map((r) => <tr key={r.indicator}><td>{short(r.indicator)}</td>{r.values.map((v, i) => <td key={i} className="num">{show(v)}</td>)}</tr>)}</tbody>
              </table>
            )}
            {(stage === 1 || stage === 2) && (
              <table>
                <thead><tr><th className="eco">Economy</th><th>Indicator</th><th>Year</th><th className="num">Value</th>{stage === 2 && <th>Check</th>}</tr></thead>
                <tbody>{long.map((r, i) => (
                  <tr key={i} className={stage === 2 && r.missing ? 'flag' : ''}>
                    <td className="eco">{r.economy}</td><td>{r.indicator}</td><td>{r.year}</td><td className="num">{show(r.value)}</td>
                    {stage === 2 && <td>{r.missing ? 'Missing' : 'OK'}</td>}
                  </tr>))}
                </tbody>
              </table>
            )}
            {stage === 3 && (
              <table>
                <thead><tr><th>Indicator</th><th className="num">Latest</th><th>Year</th><th>Coverage</th></tr></thead>
                <tbody>{served.map((r) => (
                  <tr key={r.indicator}><td>{r.indicator}</td><td className="num">{show(r.latest.value)}</td><td>{r.latest.year}</td>
                    <td><span className="bar"><i style={{ width: `${r.share * 100}%` }} /></span> {Math.round(r.share * 100)}%</td></tr>))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </section>
    </>
  );
}
