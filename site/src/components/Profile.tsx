import { profile } from '../content';

export default function Profile() {
  return (
    <section id="profile" className="tint">
      <div className="wrap profile">
        <h2>Profile</h2>
        <p>{profile}</p>
      </div>
    </section>
  );
}
