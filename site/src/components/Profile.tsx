import { profile } from '../content';

// The first sentence leads in full ink; the rest follows in grey.
const end = profile.indexOf('. ') + 1;

export default function Profile() {
  return (
    <section id="profile">
      <div className="wrap profile">
        <h2>Profile</h2>
        <p><strong>{profile.slice(0, end)}</strong>{profile.slice(end)}</p>
      </div>
    </section>
  );
}
