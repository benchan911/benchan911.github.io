import { useState } from 'react';
import { links, twin } from '../content';
import Coverage from './Coverage';
import Twin from './Twin';

export default function Main() {
  const [reply, setReply] = useState(twin.hello);
  return (
    <header className="hero" id="top">
      <div className="wrap">
        <div className="intro">
          <div className="pitch">
            <h1>I get enterprise data ready to use, and I’m moving into data engineering</h1>
            <p>I work in Singapore at Accenture, on test data, automated data loading and database alignment for cloud migration.</p>
            <div className="buttons">
              <a className="button primary" href={links.github}>GitHub</a>
              <a className="button" href={links.linkedin}>LinkedIn</a>
            </div>
          </div>
          <div className="twin-box">
            <p className="bubble" role="status">{reply}</p>
            <div className="asks" role="group" aria-label="Ask Benjamin’s digital twin">
              {twin.answers.map(([question, answer]) => (
                <button key={question} aria-pressed={reply === answer} onClick={() => setReply(answer)}>{question}</button>
              ))}
            </div>
            <Twin talking={reply} />
          </div>
        </div>
        <Coverage />
      </div>
    </header>
  );
}
