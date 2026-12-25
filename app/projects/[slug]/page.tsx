import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TopNav from "@/components/TopNav";
import ScrollToTop from "@/components/ScrollToTop";
import ProjectIcon from "@/components/ProjectIcon";
import Footer from "@/components/Footer";
import { getProject, projects } from "@/data/projects";
import { site } from "@/data/site";
import RollText from "@/components/RollText";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = getProject((await params).slug);
  return p ? { title: `${p.name} | ${site.fullName}`, description: p.summary } : {};
}

export default async function ProjectPage({ params }: Params) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const isGitHub = p.repo.includes("github.com");
  const others = projects.filter((o) => o.slug !== p.slug).slice(0, 3);

  return (
    <>
      <ScrollToTop />
      <TopNav />
      <main>
        {/* Hero: white band */}
        <section className="hero project-hero band-white">
          <div className="container">
            <Link href="/#projects" className="crumb">
              ← All projects
            </Link>
            <span className="icon-tile icon-tile-lg">
              <ProjectIcon name={p.icon} size={30} />
            </span>
            <span className="eyebrow">{p.category}</span>
            <h1 className="t-display">{p.name}</h1>
            <p className="hero-sub t-body-lg">{p.summary}</p>
            <div className="hero-actions">
              {p.demo && (
                <a className="btn btn-primary" href={p.demo} target="_blank" rel="noreferrer">
                  <RollText>{p.demoLabel ?? "Live demo"}</RollText>
                </a>
              )}
              <a className={p.demo ? "btn btn-dark" : "btn btn-primary"} href={p.repo} target="_blank" rel="noreferrer">
                <RollText>{isGitHub ? "View on GitHub" : "View profile"}</RollText>
              </a>
            </div>
          </div>
        </section>

        {/* Screenshot: stone band */}
        {p.image && (
          <section className="band band-stone" style={{ padding: "48px 0" }}>
            <div className="container">
              <img className="shot" src={p.image} alt={`Screenshot of ${p.name}`} />
            </div>
          </section>
        )}

        {/* Pipeline strip: navy band */}
        {p.pipeline && (
          <section className="band band-navy on-dark" style={{ padding: "48px 0" }}>
            <div className="container">
              <span className="eyebrow">How data flows</span>
              <div className="flow">
                {p.pipeline.map((s, i) => (
                  <span key={s} className="flow-step">
                    {s}
                    {i < p.pipeline!.length - 1 && <span className="flow-arrow">→</span>}
                  </span>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Body: warm band */}
        <section className="band band-warm">
          <div className="container project-body">
            <div>
              <h2 className="t-heading-lg">What it is</h2>
              <div className="prose">
                {p.about.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
              <h2 className="t-heading-lg" style={{ marginTop: 56 }}>
                How it works
              </h2>
              <ol className="steps">
                {p.howItWorks.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
              {p.decisions && (
                <>
                  <h2 className="t-heading-lg" style={{ marginTop: 56 }}>
                    Design decisions
                  </h2>
                  <ul className="decisions">
                    {p.decisions.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
            <aside className="side-card">
              <span className="label-mono">Tools used</span>
              <div className="chip-row">
                {p.stack.map((s) => (
                  <span key={s} className="chip">
                    {s}
                  </span>
                ))}
              </div>
              {p.context && (
                <>
                  <span className="label-mono" style={{ marginTop: 8 }}>
                    Context
                  </span>
                  <p>{p.context}</p>
                </>
              )}
              {p.writeup && (
                <>
                  <span className="label-mono" style={{ marginTop: 8 }}>
                    Read the write-up
                  </span>
                  <Link className="writeup-link" href={p.writeup.href}>
                    {p.writeup.thumb && (
                      <span className="writeup-img">
                        <img src={p.writeup.thumb} alt="" />
                        <span className="writeup-cue" aria-hidden="true">
                          <span className="writeup-cue-text">
                            <span>Read now</span>
                          </span>
                          <span className="writeup-cue-arrow">→</span>
                        </span>
                      </span>
                    )}
                    <span className="writeup-title">{p.writeup.title}</span>
                  </Link>
                </>
              )}
              <a className="btn btn-primary" href={p.demo ?? p.repo} target="_blank" rel="noreferrer" style={{ marginTop: 8 }}>
                <RollText>{p.demo ? p.demoLabel ?? "Live demo" : "Open repository"}</RollText>
              </a>
            </aside>
          </div>
        </section>

        {/* More projects: navy band */}
        <section className="band band-navy on-dark">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">Keep exploring</span>
                <h2 className="t-heading-lg">More projects</h2>
              </div>
              <Link className="text-link" href="/#projects">
                All projects
              </Link>
            </div>
            <div className="next-grid">
              {others.map((o) => (
                <Link key={o.slug} className="card-dark" href={`/projects/${o.slug}`} style={{ minHeight: 200 }}>
                  <span className="icon-tile">
                    <ProjectIcon name={o.icon} />
                  </span>
                  <span className="label-mono" style={{ color: "var(--coral-soft)" }}>
                    {o.category}
                  </span>
                  <h3 className="t-heading-sm">{o.name}</h3>
                  <p className="card-dark-desc">{o.summary}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
