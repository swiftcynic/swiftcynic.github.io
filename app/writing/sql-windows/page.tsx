import type { Metadata } from "next";
import Link from "next/link";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import ReadingProgress from "@/components/case-study/ReadingProgress";
import RowGuess from "@/components/sql-windows/RowGuess";
import GroupVsWindow from "@/components/sql-windows/GroupVsWindow";
import RowNumberPicker from "@/components/sql-windows/RowNumberPicker";
import RankTies from "@/components/sql-windows/RankTies";
import LagChange from "@/components/sql-windows/LagChange";
import RunningTotal from "@/components/sql-windows/RunningTotal";
import FrameTrap from "@/components/sql-windows/FrameTrap";
import MovingAverage from "@/components/sql-windows/MovingAverage";
import SqlCode from "@/components/sql-windows/SqlCode";
import { site } from "@/data/site";
import "../piece-rates/case-study.css";
import "../crop-pests/crop-pests.css";
import "./sql-windows.css";

export const metadata: Metadata = {
  title: `Five SQL window functions every analyst should know | ${site.fullName}`,
  description:
    "ROW_NUMBER, RANK and DENSE_RANK, LAG, running totals with SUM and moving averages with AVG, explained with small tables you can change and watch the results update.",
};

const stats = [
  { fig: "5", tone: "roy", note: "functions that cover most of the comparisons an analyst gets asked for" },
  { fig: "1", tone: "ink", note: "keyword they all share, OVER, which tells SQL which rows to look at" },
  { fig: "0", tone: "ink", note: "rows lost along the way, which is the big difference from GROUP BY" },
  { fig: "7", tone: "roy", note: "interactive figures, each with the query beside its result" },
];

const anatomy = `SUM(amount) OVER (
  PARTITION BY customer    -- rows that belong together
  ORDER BY order_date      -- the order to read them in
  ROWS BETWEEN 6 PRECEDING -- how far back from the
       AND CURRENT ROW     -- current row to reach
)`;

const qualify = `-- PostgreSQL, MySQL, SQL Server: wrap the query
WITH numbered AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY customer
                               ORDER BY order_date DESC) AS rn
  FROM orders
)
SELECT * FROM numbered WHERE rn = 1;

-- Snowflake, BigQuery, DuckDB: filter in place
SELECT *
FROM orders
QUALIFY ROW_NUMBER() OVER (PARTITION BY customer
                           ORDER BY order_date DESC) = 1;`;

const cheat = [
  { fn: "ROW_NUMBER()", q: "Give me exactly one row per group, such as the latest order for each customer, or remove duplicate rows." },
  { fn: "RANK() / DENSE_RANK()", q: "Rank things fairly when there are ties, such as leaderboards and top N lists." },
  { fn: "LAG() / LEAD()", q: "Compare a row with the one before or after it, such as month on month or year on year change." },
  { fn: "SUM() OVER (ORDER BY …)", q: "Keep a running total, such as revenue for the year so far." },
  { fn: "AVG() OVER (ROWS BETWEEN …)", q: "Smooth out a noisy series with a moving average." },
];

export default function SqlWindowsPost() {
  return (
    <>
      <ScrollToTop />
      <TopNav />
      <ReadingProgress />
      <main className="cs pd sw">
        {/* ---------------------------------------------------------------- Hero */}
        <section className="hero band-white cs-hero">
          <div className="container">
            <Link href="/#writing" className="crumb">
              ← All writing
            </Link>
            <span className="eyebrow">Blog · SQL</span>
            <h1 className="t-display cs-title">
              <span className="lead-red">Five SQL window functions</span> every analyst should know
            </h1>
            <p className="t-body-lead cs-hero-dek">
              A lot of everyday analysis comes down to comparing a row with other rows. How did this month do against last month? What was each
              customer&apos;s latest order? Who are the top three sellers? You can answer all of these with GROUP BY and a few self-joins, but window
              functions do it in a single query and keep every row you started with. Here are the five that come up most often, and each one comes with a
              small table you can change and watch the result update.
            </p>
            <div className="cs-byline">
              <span className="logo-mark">DS</span>
              <div>
                <strong>{site.fullName}</strong>
                <span className="label-mono">9 min read · 7 interactive figures</span>
              </div>
            </div>
            <div className="cs-stats">
              {stats.map((s) => (
                <div key={s.note} className={`cs-stat is-${s.tone}`}>
                  <span className="cs-stat-fig">{s.fig}</span>
                  <span className="cs-stat-note">{s.note}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------------- The idea */}
        <section className="band band-warm">
          <div className="container cs-grid">
            <div className="cs-prose">
              <span className="eyebrow">The idea</span>
              <h2 className="t-heading-section">A window function looks at a group of rows without collapsing them into one</h2>
              <p>
                GROUP BY is usually the first tool we learn for summarising data, and it works by folding many rows into one. Ask for each
                customer&apos;s total spend and you get one row per customer, and the individual orders are gone.
              </p>
              <p>
                A window function does the same sum, but instead of replacing the rows it writes the answer next to each of them. Every row can see
                its &ldquo;window&rdquo;, the set of related rows around it, and still keeps its own details. That is what makes it possible to ask
                questions like &ldquo;what share of this customer&apos;s spending was this order?&rdquo; in a single pass.
              </p>
              <p>Before going further, try this one.</p>
            </div>
            <RowGuess />
          </div>
        </section>

        <section className="band band-white">
          <div className="container">
            <GroupVsWindow />
            <div className="cs-prose cs-narrow">
              <h3 className="t-heading-sm">Every window function is built from the same three parts</h3>
              <p>
                Everything that makes a window function work sits inside the brackets after <code>OVER</code>. All three parts are optional, and
                leaving one out changes the answer in ways that are worth knowing about.
              </p>
            </div>
            <div className="sw-anatomy">
              <SqlCode code={anatomy} label="The parts of an OVER clause" />
              <ul className="cs-defs">
                <li>
                  <strong>PARTITION BY</strong> splits the rows into groups, and the function starts fresh in each one. Leave it out and the
                  whole table is one big group.
                </li>
                <li>
                  <strong>ORDER BY</strong> sets the order the rows are read in. Ranking functions and LAG need it, and adding it to SUM or AVG
                  turns them into running calculations.
                </li>
                <li>
                  <strong>The frame</strong> (ROWS or RANGE BETWEEN …) says exactly how many rows around the current one to include. When you
                  don&apos;t write one, SQL picks a default, and that default catches people out.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ 1. ROW_NUMBER */}
        <section className="band band-warm" id="row-number">
          <div className="container">
            <div className="cs-part">
              <span className="cs-part-num">01</span>
              <div>
                <span className="eyebrow">Function one · ROW_NUMBER</span>
                <h2 className="t-heading-section">Use ROW_NUMBER when you need exactly one row from each group</h2>
              </div>
            </div>
            <div className="cs-prose cs-narrow">
              <p>
                ROW_NUMBER gives every row in a partition a number, starting at 1 and going up by one, in whatever order you ask for. On its own
                that doesn&apos;t sound very useful. It becomes useful as soon as you keep only the rows numbered 1, because that gives you one row
                per group, picked by a rule you control.
              </p>
              <p>
                This is how you get each customer&apos;s most recent order, each product&apos;s current price from a price history table, or the
                latest status of every ticket. It is also the cleanest way to remove duplicate rows: number the copies and keep only the first.
              </p>
            </div>
            <RowNumberPicker />
            <div className="cs-prose cs-narrow">
              <h3 className="t-heading-sm">You can&apos;t filter on a window function in WHERE</h3>
              <p>
                SQL works out the WHERE clause before it calculates any window functions, so <code>WHERE ROW_NUMBER() OVER (…) = 1</code> is an
                error. You either wrap the query in a CTE, as Figure 2 does, or use QUALIFY in the databases that support it, which acts like a
                WHERE clause that runs after the windows are calculated.
              </p>
            </div>
            <div className="sw-narrow-code">
              <SqlCode code={qualify} label="Two ways to keep only the first row" />
            </div>
          </div>
        </section>

        {/* -------------------------------------------------- 2. RANK, DENSE_RANK */}
        <section className="band band-white" id="rank">
          <div className="container">
            <div className="cs-part">
              <span className="cs-part-num is-lincoln">02</span>
              <div>
                <span className="eyebrow">Function two · RANK and DENSE_RANK</span>
                <h2 className="t-heading-section">RANK and DENSE_RANK only disagree when there is a tie, and ties happen more often than you&apos;d think</h2>
              </div>
            </div>
            <div className="cs-prose cs-narrow">
              <p>
                ROW_NUMBER never repeats a number, even when two rows are identical, so somebody has to lose the coin toss. That is fine for picking
                one row, but it is unfair for a leaderboard. RANK and DENSE_RANK both give tied rows the same number. The difference is what happens
                next.
              </p>
              <p>
                RANK leaves a gap after a tie, the way a race does. If three people share second place, the next person is fifth. DENSE_RANK
                doesn&apos;t leave a gap, so the next person is third. Neither is wrong, but they answer different questions, and &ldquo;show me
                the top three&rdquo; gives you a different number of people with each one.
              </p>
            </div>
            <RankTies />
            <div className="cs-prose cs-narrow">
              <p>
                So when someone asks for the top three, it&apos;s worth asking them what should happen with ties. If they want exactly three rows,
                use ROW_NUMBER with a tiebreaker. If they want everyone who did as well as the third best person, use RANK. If they mean the top
                three <em>scores</em>, however many people share them, use DENSE_RANK.
              </p>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------- 3. LAG, LEAD */}
        <section className="band band-warm" id="lag">
          <div className="container">
            <div className="cs-part">
              <span className="cs-part-num">03</span>
              <div>
                <span className="eyebrow">Function three · LAG and LEAD</span>
                <h2 className="t-heading-section">LAG lets each row look back at an earlier row, so you can measure change without a self-join</h2>
              </div>
            </div>
            <div className="cs-prose cs-narrow">
              <p>
                <code>LAG(revenue, 1)</code> hands each row the revenue from one row earlier, and <code>LEAD</code> does the same looking forward.
                Before window functions, getting last month&apos;s number into this month&apos;s row meant joining the table to itself on a date
                offset, which is slow to write and easy to get wrong.
              </p>
              <p>
                The second argument is how far back to look, and choosing it carefully matters more than people expect. Monthly sales data almost
                always has a season, and comparing each month with the one before it mostly measures the season.
              </p>
            </div>
            <LagChange />
            <div className="cs-prose cs-narrow">
              <p>
                Notice what happens at the start of the table. The first row has nothing before it, so LAG returns NULL, and so does any sum that
                uses it. That is usually the honest answer, but if you would rather have a zero or some other value, LAG takes a third argument
                for the default: <code>LAG(revenue, 1, 0)</code>.
              </p>
              <p>
                One more thing to watch for is gaps. LAG counts rows, not calendar months, so if a month with no sales is missing from the table,
                &ldquo;one row back&rdquo; quietly becomes two months back. Filling in the missing months with a calendar table first avoids that.
              </p>
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------- 4. running SUM */}
        <section className="band band-white" id="running-total">
          <div className="container">
            <div className="cs-part">
              <span className="cs-part-num is-ink">04</span>
              <div>
                <span className="eyebrow">Function four · SUM as a running total</span>
                <h2 className="t-heading-section">Put an ORDER BY inside the window and SUM becomes a running total</h2>
              </div>
            </div>
            <div className="cs-prose cs-narrow">
              <p>
                In Figure 1, <code>SUM(amount) OVER (PARTITION BY customer)</code> gave every row the full customer total. Add an ORDER BY inside
                the brackets and the meaning changes. Now each row gets the sum of everything from the start of its partition up to itself, which
                is a running total. Add PARTITION BY year as well and you have the year-to-date figure that so many finance reports ask for.
              </p>
            </div>
            <RunningTotal />
            <div className="cs-prose cs-narrow">
              <h3 className="t-heading-sm">The default frame treats tied rows as one</h3>
              <p>
                There is a catch here that is easy to miss. When you write ORDER BY without a frame, SQL fills in{" "}
                <code>RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code> for you. RANGE works with values rather than positions, so every
                row with the same date counts as the same point in the order, and they all get the total for the end of that day.
              </p>
              <p>
                With monthly data, where each month appears once, you&apos;ll never notice. With individual transactions, several of which can
                share a date, the running total jumps instead of climbing step by step.
              </p>
            </div>
            <FrameTrap />
            <div className="cs-prose cs-narrow">
              <p>
                The fix is to say what you mean. Write <code>ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code> and add a unique column
                such as an id to the ORDER BY, so the order of tied rows is fixed and the same query gives the same answer every time it runs.
              </p>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------- 5. moving AVG */}
        <section className="band band-warm" id="moving-average">
          <div className="container">
            <div className="cs-part">
              <span className="cs-part-num">05</span>
              <div>
                <span className="eyebrow">Function five · AVG as a moving average</span>
                <h2 className="t-heading-section">A moving average uses a frame that slides along with the current row</h2>
              </div>
            </div>
            <div className="cs-prose cs-narrow">
              <p>
                A running total looks all the way back to the first row. A moving average only looks back a fixed number of rows, so the window
                slides forward one day at a time. <code>ROWS BETWEEN 6 PRECEDING AND CURRENT ROW</code> means today and the six days before it,
                which makes a seven-day average.
              </p>
              <p>
                Daily data is noisy, and a lot of that noise follows the calendar. In the made-up shop below, weekends are always busier than
                weekdays. Picking a window that matches the length of that cycle makes it cancel out.
              </p>
            </div>
            <MovingAverage />
            <div className="cs-prose cs-narrow">
              <p>
                The shaded area at the start of the chart is worth a second look. The first few days don&apos;t have a full window behind them,
                so their &ldquo;seven-day&rdquo; average is really an average of one, two or three days. SQL doesn&apos;t warn you about this. If
                it matters, count the rows in the frame with <code>COUNT(*) OVER (…)</code> using the same frame and leave out the rows where the
                count is too small.
              </p>
              <p>
                The same pattern turns up well beyond dashboards. The lag features and the 7-day and 28-day rolling means in my{" "}
                <Link href="/projects/retailiq">RetailIQ demand forecasting project</Link> are built on exactly this idea, with every window
                looking strictly backwards so the model never sees the future.
              </p>
            </div>
          </div>
        </section>

        {/* --------------------------------------------------------- Conclusion */}
        <section className="band band-stone">
          <div className="container cs-grid">
            <div className="cs-prose">
              <span className="eyebrow">Wrapping up</span>
              <h2 className="t-heading-section">Here is which function to reach for, depending on the question you&apos;ve been asked</h2>
              <ul className="sw-cheat">
                {cheat.map((c) => (
                  <li key={c.fn}>
                    <code>{c.fn}</code>
                    <span>{c.q}</span>
                  </li>
                ))}
              </ul>
              <p>
                If you remember only one thing, make it this: write out the full OVER clause, partition, order and frame, even when the defaults
                would do. It takes a few extra seconds, and the next person to read the query, which is often you a month later, won&apos;t have
                to guess what it does.
              </p>
            </div>
            <aside className="cs-method">
              <span className="label-mono">How this was made</span>
              <ul>
                <li>All the tables in this post are small made-up examples, built so that each function has something to show, like ties, shared dates and a seasonal year.</li>
                <li>Each figure works out its results in your browser. I checked every result against the same queries run in DuckDB.</li>
                <li>
                  The queries stick to standard SQL, so they should work in PostgreSQL, Snowflake and most other modern databases. QUALIFY is the
                  exception, and it only works in the databases named next to it.
                </li>
                <li>Charts are drawn with Chart.js.</li>
              </ul>
              <span className="label-mono" style={{ marginTop: 16 }}>
                Further reading
              </span>
              <ol className="cs-refs">
                <li>
                  <a href="https://www.postgresql.org/docs/current/tutorial-window.html" target="_blank" rel="noreferrer">
                    PostgreSQL tutorial on window functions
                  </a>
                </li>
                <li>
                  <a href="https://duckdb.org/docs/stable/sql/functions/window_functions" target="_blank" rel="noreferrer">
                    DuckDB window function reference
                  </a>
                </li>
                <li>
                  <Link href="/projects/retailiq">RetailIQ, where these windows become forecasting features</Link>
                </li>
              </ol>
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
