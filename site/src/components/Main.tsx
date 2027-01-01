import { links } from '../content';
import Coverage from './Coverage';

export default function Main() {
  return (
    <header className="hero" id="top">
      <div className="wrap">
        <div className="intro">
          <h1>I get enterprise data ready to use, and I’m moving into data engineering</h1>
          <div>
            <p>I work in Singapore at Accenture, on test data, automated data loading and database alignment for cloud migration.</p>
            <div className="buttons">
              <a className="button primary" href={links.github}>GitHub</a>
              <a className="button" href={links.linkedin}>LinkedIn</a>
            </div>
          </div>
        </div>
        <Coverage />
      </div>
    </header>
  );
}
