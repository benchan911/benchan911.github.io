import { role } from '../content';
import SocialIcons from './SocialIcons';

/** Landing screen: icons, name and title, as in the template. */
export default function Main() {
  return (
    <header className="hero" id="top">
      <div className="wrap">
        <div className="icons"><SocialIcons /></div>
        <h1>Benjamin Chan</h1>
        <p className="role">{role}</p>
      </div>
    </header>
  );
}
