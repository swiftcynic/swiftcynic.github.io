import { faqs, site } from "@/data/site";
import RollText from "./RollText";

export default function Contact() {
  return (
    <section id="contact" className="band band-navy on-dark">
      <div className="container contact-grid">
        <div className="cta-panel">
          <span className="eyebrow" style={{ marginBottom: 0 }}>
            Let&apos;s talk
          </span>
          <h2 className="t-display-lg">What are you looking for, and what might stop you from hiring me?</h2>
          <p>
            Tell me about the role you need to fill and any doubt you have after looking through my work. It may be a gap in
            my experience, a tool you expected to see or a decision in one of my projects. I will answer you directly and
            show you the work behind my answer.
          </p>
          <div className="cta-actions">
            <a className="btn btn-primary btn-lg" href={`mailto:${site.email}`}>
              <RollText>Email me</RollText>
            </a>
            <a className="btn btn-outline-dark btn-lg" href={site.linkedinUrl} target="_blank" rel="noreferrer">
              Connect on LinkedIn
            </a>
          </div>
        </div>
        <div>
          <h3 className="faq-title">Get to know me</h3>
          {faqs.map((f) => (
            <details key={f.q} name="get-to-know-me" className="faq-row">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
