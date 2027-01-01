import { history } from '../content';

export default function Timeline() {
  return (
    <section id="history">
      <div className="wrap">
        <h2>Career history</h2>
        <ol className="timeline">
          {history.map((h) => (
            <li key={h.title} className={h.kind}>
              <p className="when">{h.when}</p>
              <div>
                <h3>{h.title}</h3>
                <p className="muted">{h.where}</p>
                {h.text && <p>{h.text}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
