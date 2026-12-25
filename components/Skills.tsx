import { certifications, skillGroups, stats } from "@/data/site";

export default function Skills() {
  return (
    <section id="skills" className="band band-white">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">Skills and Certifications</span>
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

        <div className="certs">
          <h3 className="t-heading-sm">These are the certifications I have earned along the way</h3>
          <ul className="cert-grid">
            {certifications.map((c) => (
              <li key={`${c.issuer}-${c.title}`} className="cert-card">
                <div className="cert-meta label-mono">
                  <span>{c.issuer}</span>
                  {c.year && <span>{c.year}</span>}
                </div>
                <div className="cert-body">
                  <h4>{c.title}</h4>
                  {c.note && <p>{c.note}</p>}
                  {c.url && (
                    <a
                      className="text-link"
                      href={c.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Show credential for ${c.title} (opens in a new tab)`}
                    >
                      Show credential
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
