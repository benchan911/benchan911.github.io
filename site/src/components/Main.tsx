import { useState } from 'react';
import { role, twin } from '../content';
import SocialIcons from './SocialIcons';
import Twin from './Twin';

/** Landing screen, laid out like the template: round portrait, icons, name, title. */
export default function Main() {
  const [reply, setReply] = useState(twin.hello);
  return (
    <header className="hero" id="top">
      <div className="wrap about">
        <Twin talking={reply} />
        <div className="content">
          <div className="icons"><SocialIcons /></div>
          <h1>Benjamin Chan</h1>
          <p className="role">{role}</p>
          <p className="bubble" role="status">{reply}</p>
          <div className="asks" role="group" aria-label="Ask Benjamin’s digital twin">
            {twin.answers.map(([question, answer]) => (
              <button key={question} aria-pressed={reply === answer} onClick={() => setReply(answer)}>{question}</button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
