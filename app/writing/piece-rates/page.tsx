import type { Metadata } from "next";
import Link from "next/link";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import ReadingProgress from "@/components/case-study/ReadingProgress";
import GuessReveal from "@/components/case-study/GuessReveal";
import EarningsHistogram from "@/components/case-study/EarningsHistogram";
import PayCurve from "@/components/case-study/PayCurve";
import JobsDumbbell from "@/components/case-study/JobsDumbbell";
import LoafingDay from "@/components/case-study/LoafingDay";
import ProductivityRace from "@/components/case-study/ProductivityRace";
import PriceGap from "@/components/case-study/PriceGap";
import TurnoverGap from "@/components/case-study/TurnoverGap";
import TenureWaffle from "@/components/case-study/TenureWaffle";
import IncentiveLoops from "@/components/case-study/IncentiveLoops";
import LeverCompare from "@/components/case-study/LeverCompare";
import { site } from "@/data/site";
import "./case-study.css";
import RollText from "@/components/RollText";

export const metadata: Metadata = {
  title: `Piece rates at Lincoln Electric vs Roy's machine shop | ${site.fullName}`,
  description:
    "An interactive case study: why the same pay-per-piece system made Lincoln Electric famously productive and taught Roy's machine shop to hide its work.",
};

const stats = [
  { fig: "50.4%", tone: "roy", note: "of Roy's piecework hours earned less than the 85¢ base rate" },
  { fig: "17.4%", tone: "roy", note: "of his quota hours were deliberately spent loafing" },
  { fig: "≈7×", tone: "lincoln", note: "growth in Lincoln's productivity index, 1934–1971" },
  { fig: "90%", tone: "lincoln", note: "Lincoln's 1974 year-end bonus, as a share of wages" },
];

export default function PieceRatesCaseStudy() {
  return (
    <>
      <ScrollToTop />
      <TopNav />
      <ReadingProgress />
      <main className="cs">
        {/* ---------------------------------------------------------------- Hero */}
        <section className="hero band-white cs-hero">
          <div className="container">
            <Link href="/#writing" className="crumb">
              ← All writing
            </Link>
            <span className="eyebrow">Case study · Labour economics</span>
            <h1 className="t-display cs-title">
              <span className="lead-red">The same remuneration system produced completely different outcomes</span> at Lincoln Electric and
              at Roy&apos;s machine shop, and the reason wasn&apos;t the piece rate itself.
            </h1>
            <p className="t-body-lead cs-hero-dek">
              Pay people for every piece they make and they&apos;ll make more pieces. That&apos;s the theory. Two classic cases from the 1940s to
              the 1970s show it working brilliantly in one factory and failing in another, and the data shows exactly where it broke.
            </p>
            <div className="cs-byline">
              <span className="logo-mark">DS</span>
              <div>
                <strong>{site.fullName}</strong>
                <span className="label-mono">12 min read · 9 interactive figures</span>
              </div>
            </div>
            <div className="cs-stats">
              {stats.map((s) => (
                <div key={s.fig} className={`cs-stat is-${s.tone}`}>
                  <span className="cs-stat-fig">{s.fig}</span>
                  <span className="cs-stat-note">{s.note}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- The puzzle */}
        <section className="band band-warm">
          <div className="container cs-grid">
            <div className="cs-prose">
              <span className="eyebrow">The puzzle</span>
              <h2 className="t-heading-section">Two workplaces that used the same incentive</h2>
              <p>
                In 1944 the sociologist <strong>Donald Roy</strong> took a job as a radial-drill operator in the machine shop of a steel-processing plant and,
                without telling anyone, kept a diary of every hour he worked for eleven months. The shop paid by the piece, with a guaranteed
                base rate of 85 cents an hour.
              </p>
              <p>
                Around the same time, the <strong>Lincoln Electric Company</strong> in Cleveland was paying almost all of its factory workers
                by the piece too, with no hourly wage at all. By 1974 it made more than 40% of the arc-welding equipment sold in the United
                States.
              </p>
              <p>
                It was the same idea, yet one became a Harvard Business School legend for productivity; the other became a textbook example of workers
                deliberately producing less. The difference isn&apos;t the piece rate. It&apos;s everything around it.
              </p>
            </div>
            <GuessReveal />
          </div>
        </section>

        {/* ------------------------------------------------------- Part 1: Roy */}
        <section className="band band-white" id="roy">
          <div className="container">
            <div className="cs-part">
              <span className="cs-part-num">01</span>
              <div>
                <span className="eyebrow">Part one · Roy&apos;s machine shop, 1944–45</span>
                <h2 className="t-heading-section">Workers found two ways to hold back</h2>
              </div>
            </div>
            <div className="cs-prose cs-narrow">
              <p>
                Roy&apos;s colleagues sorted every job into two bins. <strong>&ldquo;Gravy&rdquo;</strong> jobs were priced loosely enough to
                earn well. <strong>&ldquo;Stinkers&rdquo;</strong> were priced so tightly that no reasonable effort would earn a premium.
                Each bin produced its own kind of restriction:
              </p>
              <ul className="cs-defs">
                <li>
                  <strong>Quota restriction</strong> on gravy jobs: never report more than about $1.25 an hour, the group&apos;s informal
                  ceiling, because beating it would reveal how loose the price was.
                </li>
                <li>
                  <strong>Goldbricking</strong> on stinkers: if the premium is out of reach, stop trying. The 85-cent guarantee is paid
                  regardless.
                </li>
              </ul>
              <p>If that&apos;s true, Roy&apos;s own earnings shouldn&apos;t look like a bell curve. They should have two humps and a wall.</p>
            </div>
            <EarningsHistogram />
          </div>
        </section>

        <section className="band band-navy on-dark cs-quote-band">
          <div className="container">
            <blockquote className="cs-quote">
              <p>
                &ldquo;Yes! They&apos;d pay me, once! Don&apos;t you know that if I turned in $1.50 an hour on these pump bodies tonight, the
                whole God-damned Methods Department would be down here tomorrow? And they&apos;d retime this job so quick it would make your head
                swim! And when they retimed it, they&apos;d cut the price in half!&rdquo;
              </p>
              <footer>
                <span className="label-mono">Jack Starkey, radial-drill operator, to Roy on his first day · Roy (1952), p. 430</span>
              </footer>
            </blockquote>
          </div>
        </section>

        <section className="band band-white">
          <div className="container">
            <div className="cs-prose cs-narrow">
              <h2 className="t-heading-lg">The ratchet and the flat line</h2>
              <p>
                Starkey describes what economists call the <strong>ratchet effect</strong>: today&apos;s high output becomes tomorrow&apos;s
                tighter standard, so a smart worker never shows it. Add a base-rate guarantee, and the reward for effort goes flat at both
                ends. Try it below.
              </p>
            </div>
            <PayCurve />
            <div className="cs-prose cs-narrow">
              <p>
                Was the ceiling real, or just talk? Roy tested it. On twenty jobs he quietly ran at full speed for short stretches to see what
                was possible. Then he turned in $1.25 like everyone else.
              </p>
            </div>
            <JobsDumbbell />
            <div className="cs-prose cs-narrow">
              <p>
                The waste didn&apos;t shrink with experience, it actually grew. As Roy got faster, he reached the quota sooner and spent the rest of
                the shift stretching out the work or sitting on a box.
              </p>
            </div>
            <LoafingDay />
          </div>
        </section>

        {/* --------------------------------------------------- Part 2: Lincoln */}
        <section className="band band-warm" id="lincoln">
          <div className="container">
            <div className="cs-part">
              <span className="cs-part-num is-lincoln">02</span>
              <div>
                <span className="eyebrow">Part two · Lincoln Electric, 1934–1975</span>
                <h2 className="t-heading-section">The same piece rate, but with the trap removed</h2>
              </div>
            </div>
            <div className="cs-prose cs-narrow">
              <p>
                Lincoln&apos;s workers were paid by the piece with no hourly floor. Its rules were written almost as a direct answer to
                Starkey&apos;s fear: a price could never be cut because a worker earned &ldquo;too much,&rdquo; only when management changed the
                method. Workers could challenge any rate. On top sat a large year-end bonus and, after two years, a guarantee of at least 30
                hours&apos; work a week.
              </p>
              <p>What does a workforce do when showing its real speed is safe?</p>
            </div>
            <ProductivityRace />
            <div className="cs-prose cs-narrow">
              <p>
                Productivity gains can quietly turn into job cuts or higher margins. At Lincoln a large share went to customers as lower prices
                and to workers as bonuses. That mattered: it kept demand, and so jobs, growing.
              </p>
            </div>
            <PriceGap />
            <div className="cs-two">
              <TurnoverGap />
              <TenureWaffle />
            </div>
          </div>
        </section>

        <section className="band band-navy on-dark cs-quote-band">
          <div className="container">
            <blockquote className="cs-quote">
              <p>
                &ldquo;When we set a piecework price, that price cannot be changed just because, in management&apos;s opinion, the worker is
                making too much money. Whether he earns two times or three times his normal amount makes no difference&hellip; If this is not
                carried out 100 percent, piecework cannot work.&rdquo;
              </p>
              <footer>
                <span className="label-mono">William Irrgang, Lincoln Electric chairman · Fast &amp; Berg (1975), p. 5</span>
              </footer>
            </blockquote>
          </div>
        </section>

        {/* ---------------------------------------------------------- Mechanism */}
        <section className="band band-white">
          <div className="container">
            <div className="cs-part">
              <span className="cs-part-num is-ink">03</span>
              <div>
                <span className="eyebrow">Part three · Why the difference</span>
                <h2 className="t-heading-section">The difference comes from the feedback loop, not the rate</h2>
              </div>
            </div>
            <div className="cs-prose cs-narrow">
              <p>
                A piece rate is a promise about the future as much as the present. Workers don&apos;t ask &ldquo;what does this piece pay
                today?&rdquo; They ask &ldquo;what happens to me after I show you what I can do?&rdquo; The two shops gave opposite answers.
              </p>
            </div>
            <IncentiveLoops />
          </div>
        </section>

        <section className="band band-navy on-dark">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">Five levers</span>
                <h2 className="t-heading-section">What Lincoln got right, lever by lever</h2>
              </div>
              <p>Each lever answers a question every worker on piece rates is silently asking.</p>
            </div>
            <LeverCompare />
          </div>
        </section>

        {/* --------------------------------------------------------- Conclusion */}
        <section className="band band-warm">
          <div className="container cs-grid">
            <div className="cs-prose">
              <span className="eyebrow">Conclusion</span>
              <h2 className="t-heading-section">Pay for the whole relationship, not the piece</h2>
              <p>
                The difference in how well piece rates worked is best explained by the <strong>expected return to effort over the whole
                employment relationship</strong>. Lincoln linked direct pay for acceptable output with credible rate protection, job
                security, wider performance rewards and a way to settle disputes.
              </p>
              <p>
                Roy&apos;s workers faced the reverse: a reason to cap output on good jobs, a reason to give up on bad ones, and a group norm that
                enforced both. Piece rates work when effort, disclosure, quality and cooperation all serve the worker&apos;s present
                <em> and</em> future interests.
              </p>
              <p className="cs-caveat">
                <strong>A caveat worth keeping.</strong> These are two case studies, not an experiment. Lincoln&apos;s productivity, prices and
                turnover line up with the story but don&apos;t prove the pay system caused them, and Roy&apos;s figures describe one
                worker&apos;s record in one shop.
              </p>
            </div>
            <aside className="cs-method">
              <span className="label-mono">How this was made</span>
              <ul>
                <li>
                  Roy&apos;s Tables 1–4 were transcribed exactly from the 1952 article. Lincoln&apos;s Exhibit 5B is exact.
                </li>
                <li>
                  Lincoln&apos;s Exhibits 3A, 3C and 5A are printed charts with no tables, so I digitised them by eye. Treat those values as
                  approximate.
                </li>
                <li>Figure 2 is an illustrative model of each shop&apos;s pay rules, not observed data.</li>
                <li>Charts built with Chart.js and chartjs-plugin-annotation in a static Next.js page. Every figure has a data table.</li>
                <li>
                  Adapted from an ECON5323 group assignment at UNSW, co-written with Vrinda Chetan Jikadra.
                </li>
              </ul>
              <span className="label-mono" style={{ marginTop: 16 }}>
                References
              </span>
              <ol className="cs-refs">
                <li>
                  Fast, N. and Berg, N. (1975). <em>The Lincoln Electric Company</em>. Harvard Business School Case 9-376-028, rev. 1983.
                </li>
                <li>
                  Roy, D. (1952). Quota restriction and goldbricking in a machine shop. <em>American Journal of Sociology</em>, 57(5),
                  427–442.
                </li>
              </ol>
            </aside>
          </div>
        </section>

        <section className="band band-white">
          <div className="container">
            <div className="cta-panel cs-cta">
              <h2 className="t-display">Data tells a story when you ask it the right question.</h2>
              <p>This is how I like to work: start from a real question, get the data right, then make the answer impossible to miss.</p>
              <div className="cta-actions">
                <Link className="btn btn-primary btn-lg" href="/#projects">
                  <RollText>See my projects</RollText>
                </Link>
                <Link className="btn btn-outline-dark btn-lg" href="/#contact">
                  Get in touch
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
