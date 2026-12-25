import { writing } from "@/data/site";

const tints = ["var(--navy-teal)", "var(--surface-stone)", "var(--ink)", "var(--coral-soft)"];

export default function Writing() {
  const placeholders = writing.filter((w) => w.href === "/#").length;
  return (
    <section id="writing" className="band band-warm">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">In the spotlight</span>
            <h2 className="t-heading-lg">Writing &amp; notebooks</h2>
          </div>
          {placeholders > 0 && (
            <span className="placeholder-tag" style={{ color: "var(--eyebrow-red)" }}>
              {placeholders} placeholder {placeholders === 1 ? "post" : "posts"}
            </span>
          )}
        </div>
        <div className="spotlight-grid">
          {writing.map((w, i) => (
            <a key={w.title} href={w.href} className="spotlight-card">
              <div className="spotlight-img" style={{ background: tints[i % tints.length] }}>
                {w.thumb && <img src={w.thumb} alt="" loading="lazy" />}
              </div>
              <span className="label-mono">{w.label}</span>
              <h3 className="spotlight-title">{w.title}</h3>
              <span className="text-link">Read now</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
