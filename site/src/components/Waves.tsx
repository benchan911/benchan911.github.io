/** The landing picture: folded ribbons of light, back to front, in the style of a desktop wallpaper. */
const layers = [
  { d: 'M0 250C260 120 470 90 760 190S1290 330 1600 130V760H0z', from: '#d9ccff', to: '#a98bff' },
  { d: 'M0 360C220 210 520 190 800 310S1340 420 1600 240V760H0z', from: '#9b74ff', to: '#5b21b6' },
  { d: 'M0 330C240 380 430 520 740 490S1240 260 1600 380V760H0z', from: '#5ff0b8', to: '#0c9a6c' },
  { d: 'M0 470C300 430 480 600 800 590S1330 420 1600 500V760H0z', from: '#7c3aed', to: '#2b0f66' },
  { d: 'M0 600C280 520 560 690 860 680S1380 560 1600 620V760H0z', from: '#3a1685', to: '#10052b' },
];

export default function Waves() {
  return (
    <svg className="waves" viewBox="0 0 1600 760" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        {layers.map(({ from, to }, i) => (
          <linearGradient key={i} id={`wave${i}`} x1={i % 2} y1="0" x2={1 - (i % 2)} y2="1">
            <stop stopColor={from} /><stop offset=".75" stopColor={to} />
          </linearGradient>
        ))}
        <linearGradient id="edge"><stop stopColor="#fff" stopOpacity="0" /><stop offset=".45" stopColor="#fff" stopOpacity=".75" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#14053a" stopOpacity="0" /><stop offset="1" stopColor="#14053a" stopOpacity=".3" /></linearGradient>
      </defs>
      {layers.map(({ d }, i) => (
        <g key={i} style={{ animationDelay: `${i * 90}ms` }}>
          {i > 0 && <path d={d} fill="url(#shade)" transform="translate(0 -26)" opacity=".55" />}
          <path d={d} fill={`url(#wave${i})`} />
          <path d={d.replace(/V760H0z$/, '')} fill="none" stroke="url(#edge)" strokeWidth="2.5" />
        </g>
      ))}
    </svg>
  );
}
