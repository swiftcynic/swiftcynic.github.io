"use client";

import Link from "next/link";
import { useState } from "react";
import { categories, projects, type Category, type Project } from "@/data/projects";
import { site } from "@/data/site";
import ProjectIcon from "./ProjectIcon";
import RetailIQFlow from "./RetailIQFlow";
import RollText from "./RollText";

function ProjectCard({ p }: { p: Project }) {
  return (
    <Link className="card-dark" href={`/projects/${p.slug}`}>
      <div className="card-dark-top">
        <span className="icon-tile">
          <ProjectIcon name={p.icon} />
        </span>
        <span className="card-arrow" aria-hidden>
          →
        </span>
      </div>
      <span className="label-mono" style={{ color: "var(--coral-soft)" }}>
        {p.category}
      </span>
      <h3 className="t-heading-sm">{p.name}</h3>
      <p className="card-dark-desc">{p.summary}</p>
      <div className="chip-row">
        {p.stack.slice(0, 3).map((s) => (
          <span key={s} className="chip">
            {s}
          </span>
        ))}
      </div>
      <div className="card-dark-meta">
        {p.highlight ? <span className="card-highlight">{p.highlight}</span> : <span />}
        <span className="label-mono" style={{ color: "var(--ink-subtle)" }}>
          Details
        </span>
      </div>
    </Link>
  );
}

export default function Projects() {
  const [active, setActive] = useState<"All" | Category>("All");
  const featured = projects.find((p) => p.featured) ?? projects[0];
  // "All" shows the featured project in the big panel only; a category filter
  // lists every matching project, the featured one included.
  const list = projects.filter((p) =>
    active === "All" ? p !== featured : p.category === active,
  );

  return (
    <section id="projects" className="band band-navy on-dark">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">Projects on GitHub &amp; Tableau</span>
            <h2 className="t-heading-section">Things I&apos;ve built</h2>
            <p>These cover data engineering, streaming and machine learning from start to finish. Open any card to see the full breakdown and the tools I used.</p>
          </div>
        </div>

        {/* Featured project: stone platform panel */}
        <FeaturedPanel p={featured} />

        {/* Category tabs */}
        <div className="tabs" role="tablist" aria-label="Filter projects by category">
          {categories.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={active === c}
              className="tab"
              onClick={() => setActive(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="card-grid">
          {list.map((p) => (
            <ProjectCard key={p.slug} p={p} />
          ))}
        </div>

        <div className="projects-foot">
          <a className="btn btn-primary" href={`${site.githubUrl}?tab=repositories`} target="_blank" rel="noreferrer">
            <RollText>See all repositories</RollText>
          </a>
        </div>
      </div>
    </section>
  );
}

function FeaturedPanel({ p }: { p: Project }) {
  const overview = (
    <>
      <span className="featured-badge">♥ Featured</span>
      <h3 className="t-heading-lg">{p.name}</h3>
      <p className="platform-panel-sub">{p.summary}</p>
      <div className="chip-row">
        {p.stack.map((s) => (
          <span key={s} className="chip">
            {s}
          </span>
        ))}
      </div>
    </>
  );
  const actions = (
    <div className="platform-panel-actions">
      <Link className="btn btn-primary" href={`/projects/${p.slug}`}>
        <RollText>Explore the project</RollText>
      </Link>
      <a className="btn btn-dark" href={p.repo} target="_blank" rel="noreferrer">
        View on GitHub
      </a>
      {p.demo && (
        <a className="text-link" href={p.demo} target="_blank" rel="noreferrer">
          Live demo
        </a>
      )}
    </div>
  );
  const steps = p.pipeline ?? p.stack.slice(0, 7);

  // The animations are drawn for RetailIQ, so any other featured project gets a plain list.
  if (p.slug === "retailiq") return <RetailIQFlow steps={steps} overview={overview} actions={actions} />;

  return (
    <article className="platform-panel">
      <div className="platform-panel-copy">
        {overview}
        {actions}
      </div>
      <div className="platform-panel-visual">
        <div style={{ width: "100%" }}>
          <span className="label-mono">How data flows</span>
          <ol className="stage-list">
            {steps.map((s, i) => (
              <li key={s}>
                <span className="stage-num">{String(i + 1).padStart(2, "0")}</span>
                {s}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </article>
  );
}
