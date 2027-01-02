import { useState } from 'react';
import { role } from '../content';
import SocialIcons from './SocialIcons';
import Waves from './Waves';

/** Landing screen: round portrait, name, title and icons above the picture. */
export default function Main() {
  const [photo, setPhoto] = useState(true); // stays hidden until assets/portrait.jpg is added
  return (
    <header className="hero" id="top">
      <div className="wrap">
        {photo && <img className="portrait" src="assets/portrait.jpg" alt="Benjamin Chan" width={132} height={132} onError={() => setPhoto(false)} />}
        <h1>Benjamin Chan</h1>
        <p className="role">{role}</p>
        <div className="icons"><SocialIcons /></div>
      </div>
      <Waves />
    </header>
  );
}
