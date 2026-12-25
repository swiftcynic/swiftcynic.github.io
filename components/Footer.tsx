import { footerQuote, nav, site } from "@/data/site";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <a href="/#top" className="logo" aria-label={`${site.fullName}, home`}>
              <span>
                <span className="logo-first">{site.name}</span>
                {site.fullName.slice(site.name.length)}
              </span>
            </a>
            <figure className="footer-quote">
              <blockquote>
                <p>“{footerQuote.text}”</p>
              </blockquote>
              <figcaption>
                {footerQuote.author}, <cite>{footerQuote.source}</cite>
              </figcaption>
            </figure>
          </div>
          <div>
            <h4>Explore</h4>
            <ul>
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href}>{n.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Elsewhere</h4>
            <ul>
              <li>
                <a href={site.githubUrl} target="_blank" rel="noreferrer">
                  GitHub
                </a>
              </li>
              <li>
                <a href={site.linkedinUrl} target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
              </li>
              <li>
                <a href={site.resumeUrl}>Résumé</a>
              </li>
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              <li>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </li>
              <li>{site.location}</li>
              <li>{site.study}</li>
            </ul>
          </div>
        </div>
        <div className="footer-legal">
          <span>© {new Date().getFullYear()} {site.fullName}. All rights reserved.</span>
          <span>Built with Next.js</span>
        </div>
      </div>
    </footer>
  );
}
