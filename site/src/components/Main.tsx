import { useState } from 'react';
import { role } from '../content';
import SocialIcons from './SocialIcons';

/** Landing screen: round portrait, icons, name and title, as in the template. */
export default function Main() {
  const [photo, setPhoto] = useState(true); // stays hidden until assets/portrait.jpg is added
  return (
    <header className="hero" id="top">
      <div className="wrap">
        {photo && <img className="portrait" src="assets/portrait.jpg" alt="Benjamin Chan" width={240} height={240} onError={() => setPhoto(false)} />}
        <div className="icons"><SocialIcons /></div>
        <h1>Benjamin Chan</h1>
        <p className="role">{role}</p>
      </div>
    </header>
  );
}
