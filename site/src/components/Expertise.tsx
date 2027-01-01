import { certifications, expertise } from '../content';

export default function Expertise() {
  return (
    <section id="expertise" className="tint">
      <div className="wrap">
        <h2>Expertise</h2>
        <div className="three">
          {expertise.map((e) => (
            <div key={e.title}>
              <h3>{e.title}</h3>
              <p>{e.text}</p>
              <ul className="chips">{e.chips.map((c) => <li key={c}>{c}</li>)}</ul>
            </div>
          ))}
        </div>
        <div className="certs">
          <h3>Certifications</h3>
          <ul>
            {certifications.map((c) => (
              <li key={c.name}><img src={c.logo} alt="" /><div><strong>{c.name}</strong><span>{c.by}</span></div></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
