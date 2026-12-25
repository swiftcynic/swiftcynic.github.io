import { site } from "@/data/site";
import MilestoneSpiral from "./MilestoneSpiral";
import RollText from "./RollText";

export default function Hero() {
  return (
    <section id="top" className="hero band-white">
      <div className="container hero-grid">
        <div>
          <span className="eyebrow">{site.role}</span>
          {/* Ink for the main words, red for the one that matters most, grey for the rest. */}
          <h1 className="t-display hero-title">
            <b>
              I&apos;m <img className="hero-photo" src="/profile/dhruv-hero.jpg" alt="" width={320} height={320} /> {site.name}.
            </b>{" "}
            I design <b>data pipelines</b> that teams can <em>trust</em> and turn raw data into <b>dashboards</b> and{" "}
            <b>insights</b> people actually use.
          </h1>
          <div className="hero-actions">
            <a className="btn btn-primary btn-roll" href="/#projects">
              <RollText>Explore my projects</RollText>
            </a>
            <a className="btn btn-dark" href={site.githubUrl} target="_blank" rel="noreferrer">
              View GitHub
            </a>
          </div>
          <div className="hero-meta label-mono">
            <span className="open-to-work">Open to work</span>
            <span>{site.location}</span>
            <span>{site.study}</span>
          </div>
        </div>
        <MilestoneSpiral />
      </div>
    </section>
  );
}
