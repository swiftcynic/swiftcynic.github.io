import { skillGroups, stats } from "@/data/site";

export default function Skills() {
  return (
    <section id="skills" className="band band-white">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">Skills &amp; numbers</span>
            <h2 className="t-heading-section">Engineering and analysis are two halves of the same pipeline</h2>
            <p>I work across the stack, from ingesting raw data to presenting the final insight.</p>
          </div>
        </div>
        <div className="skills-grid">
          <div>
            {stats.map((s) => (
              <div key={s.note} className="stat-row">
                <strong>{s.figure}</strong>
                <span>{s.note}</span>
              </div>
            ))}
          </div>
          <div className="award-cards">
            {skillGroups.map((g) => (
              <article key={g.title} className={`award-card ${g.tone}`}>
                <h3 className="t-heading-sm">{g.title}</h3>
                <ul>
                  {g.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
