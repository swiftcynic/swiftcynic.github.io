import type { Metadata } from "next";
import Link from "next/link";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import ReadingProgress from "@/components/case-study/ReadingProgress";
import RLLoop from "@/components/flight-school/RLLoop";
import PenaltyPlateau from "@/components/flight-school/PenaltyPlateau";
import CrashGuess from "@/components/flight-school/CrashGuess";
import LidarSandbox from "@/components/flight-school/LidarSandbox";
import ClipExplainer from "@/components/flight-school/ClipExplainer";
import RadiusSchool from "@/components/flight-school/RadiusSchool";
import AlgoDiff from "@/components/flight-school/AlgoDiff";
import { AcademicIterations, ClipDefinition, PpoClip } from "@/components/flight-school/Algorithms";
import { clipMath, flowSource, flowStages, radiusMath } from "@/components/flight-school/math";
import { Tex } from "@/components/Tex";
import SystemFlow from "@/components/flight-school/SystemFlow";
import TrainingCurves from "@/components/flight-school/TrainingCurves";
import { site } from "@/data/site";
import { finals, trial, world } from "@/data/flight-school";
import "katex/dist/katex.min.css";
import "@fontsource/cmu-serif/latin-500.css";
import "@fontsource/cmu-serif/latin-700.css";
import "../piece-rates/case-study.css";
import "../crop-pests/crop-pests.css";
import "./flight-school.css";
import RollText from "@/components/RollText";

export const metadata: Metadata = {
  title: `I took my AI plane to flight school | ${site.fullName}`,
  description:
    "A reinforcement learning plane in Unity, trained with PPO. Vanilla PPO spent 390,000 steps learning not to crash. An 'academic learning' curriculum of easier rewards first got it to −0.11 average reward in the same 500,000 steps.",
};

const courseUrl = "https://www.udemy.com/course/ai-flight/";

const stats = [
  { fig: "−0.11", tone: "roy", note: "average reward after 500k steps with linear academies" },
  { fig: "−0.82", tone: "ink", note: "average reward for vanilla PPO with the same budget" },
  { fig: "2.1×", tone: "roy", note: `longer flights before an episode ended (${finals.linear.length.toFixed(0)} vs ${finals.vanilla.length.toFixed(0)} steps)` },
  { fig: "2", tone: "ink", note: "highlighted lines: the entire change to the PPO algorithm" },
];

export default function FlightSchoolPost() {
  return (
    <>
      <ScrollToTop />
      <TopNav />
      <ReadingProgress />
      <main className="cs pd fs">
        {/* ---------------------------------------------------------------- Hero */}
        <section className="hero band-white cs-hero">
          <div className="container">
            <Link href="/#writing" className="crumb">
              ← All writing
            </Link>
            <span className="eyebrow">Research · Reinforcement learning</span>
            <h1 className="t-display cs-title">
              <span className="lead-red">I took my AI plane to flight school</span> and it turned out it could learn more quickly than a plane that was just sent straight in to take a test.
            </h1>
            <p className="t-body-lead cs-hero-dek">
              Reinforcement learning agents are usually punished for every mistake from their very first second. My B.Tech major project asked a
              simple question: what if we taught them the way we teach people, with easy lessons first and the real test at the end?
            </p>
            <div className="cs-byline">
              <span className="logo-mark">DS</span>
              <div>
                <strong>
                  {site.fullName} <span className="fs-with">with Vrinda Jikadra</span>
                </strong>
                <span className="label-mono">12 min read · 8 interactive figures</span>
              </div>
            </div>
            <div className="hero-actions pd-hero-actions">
              <a className="btn btn-primary" href="#results">
                <RollText>Skip to the results</RollText>
              </a>
              <Link className="btn btn-outline-dark" href="/projects/wingstinct">
                Wingstinct, where it started
              </Link>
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

        {/* ------------------------------------------------------------ The game */}
        <section className="band band-warm">
          <div className="container cs-grid">
            <div className="cs-prose">
              <span className="eyebrow">The game</span>
              <h2 className="t-heading-section">Getting Above It!</h2>
              <p>
                The game is an aerial race over a <strong>{world.size} desert</strong>. A small red plane takes off from a fixed start, threads{" "}
                <strong>{world.checkpoints} checkpoint gates</strong> in order, and has to stay clear of the sand, the world&apos;s walls and the rock
                formations scattered across the course. Human players find it hard. For a neural network starting from random weights, it&apos;s
                brutal.
              </p>
              <p>
                I&apos;d learned the craft on <Link href="/projects/wingstinct">Wingstinct</Link>, my Unity ML-Agents ecosystem where hummingbirds learn
                to find nectar, and on the{" "}
                <a href={courseUrl} target="_blank" rel="noreferrer">
                  AI Flight course
                </a>
                . The workflow is the same: build the world in Unity, give an agent sensors and controls, and let PPO train it. This project took that
                workflow somewhere new. Instead of only training a plane, we changed <em>how</em> it gets trained, and measured whether it mattered.
              </p>
              <p>
                I built and ran it with Vrinda Jikadra for our final-year project at Dwarkadas J. Sanghvi College of Engineering, under the guidance of
                Dr. Kriti Srivastava.
              </p>
            </div>
            <div className="fs-shots">
              <figure>
                <img src="/writing/flight-school/course-map.jpg" alt="Top-down view of the desert course with rocks and numbered checkpoints joined by a dashed path" />
                <figcaption className="label-mono">The course from above: 16 checkpoints, joined in order</figcaption>
              </figure>
              <figure>
                <img src="/writing/flight-school/plane-and-rocks.jpg" alt="The red aircraft model next to three rock formations" />
                <figcaption className="label-mono">The agent, and the rocks it must avoid</figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------- Part 1: the RL loop */}
        <section className="band band-white" id="setup">
          <div className="container">
            <div className="cs-part">
              <span className="cs-part-num">01</span>
              <div>
                <span className="eyebrow">Part one · The setup</span>
                <h2 className="t-heading-section">Turning a game into a learning problem</h2>
              </div>
            </div>
            <div className="cs-prose cs-narrow">
              <p>
                Reinforcement learning has no labelled answers. There is an <strong>agent</strong> (the plane), an <strong>environment</strong> (the
                desert), and a loop: the agent observes a <strong>state</strong>, takes an <strong>action</strong>, and receives a{" "}
                <strong>reward</strong>. A run from take-off until a crash or the finish is an <strong>episode</strong>. The agent&apos;s only goal is to
                collect as much reward as it can, and its strategy, the <strong>policy</strong>, is a neural network.
              </p>
              <p>Here is what each of those words means in this game.</p>
            </div>
            <RLLoop />
            <div className="cs-prose cs-narrow">
              <p>
                The design choices hiding in that loop matter more than the algorithm. What the plane can sense decides what it can ever learn, and what
                you reward decides what it will try to learn first.
              </p>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------- Part 2: the plane's senses */}
        <section className="band band-warm" id="senses">
          <div className="container">
            <div className="cs-part">
              <span className="cs-part-num">02</span>
              <div>
                <span className="eyebrow">Part two · The senses</span>
                <h2 className="t-heading-section">The plane sees the world through 27 numbers and a sense of direction</h2>
              </div>
            </div>
            <div className="cs-prose cs-narrow">
              <p>
                The plane doesn&apos;t get camera pixels. It gets <strong>21 LiDAR rays</strong> in three fans (tilted up, straight ahead and tilted
                down), each fan spreading <strong>7 rays across 140°</strong>. Every ray reports how far it travels before it hits something. On top of
                that come <strong>6 checkpoint numbers</strong>: the direction the next gate faces, and the vector from the plane&apos;s nose to it.
              </p>
              <p>
                It&apos;s a compact state, which keeps training fast, but it has to carry everything: where the rocks are, how close the ground is,
                and which way to turn. Try it.
              </p>
            </div>
            <LidarSandbox />
            <div className="fs-real">
              <img src="/writing/flight-school/lidar-rays.jpg" alt="Unity screenshots of the aircraft's LiDAR rays: up, forward and down layers from the side, and 7 rays spread across 140 degrees from above" />
              <p className="cs-source">
                The real sensor in Unity, from the report: the up, forward and down fans seen from the side (left), and 7 rays spaced 23.33° apart across
                140° (right).
              </p>
            </div>
            <div className="cs-prose cs-narrow">
              <p>
                The controls are just as lean: <strong>{world.actions.length} actions</strong>, {world.actions.join(", ").toLowerCase()}. Everything
                else, from banking into a turn to lining up with a gate, has to emerge from combining them.
              </p>
            </div>
          </div>
        </section>

        {/* --------------------------------------------------- Part 3: the problem */}
        <section className="band band-white" id="problem">
          <div className="container">
            <div className="cs-part">
              <span className="cs-part-num">03</span>
              <div>
                <span className="eyebrow">Part three · The problem</span>
                <h2 className="t-heading-section">An agent that only learns to be afraid</h2>
              </div>
            </div>
            <div className="cs-grid fs-problem">
              <div className="cs-prose">
                <p>
                  The standard approach gives the agent the full rulebook on day one: reward for passing checkpoints, penalties for hitting the ground,
                  a rock or the boundary. It sounds fair. In practice a random policy almost never reaches a checkpoint, so nearly all the feedback it
                  receives is punishment.
                </p>
                <p>
                  The result is what we called <strong>penalty learning</strong>. The agent pours its training into avoiding the things that hurt and
                  barely discovers the thing that helps. In our first runs the plane showed long stretches of boundary-avoidance behaviour, and spent
                  over half a million steps learning that flying into walls and rocks was a bad idea.
                </p>
              </div>
              <CrashGuess />
            </div>
            <PenaltyPlateau />
          </div>
        </section>

        {/* ------------------------------------------------- Part 4: the idea */}
        <section className="band band-warm" id="academies">
          <div className="container">
            <div className="cs-part">
              <span className="cs-part-num">04</span>
              <div>
                <span className="eyebrow">Part four · The idea</span>
                <h2 className="t-heading-section">Academic learning starts with the easy lessons</h2>
              </div>
            </div>
            <div className="cs-prose cs-narrow">
              <p>
                Nobody learns to drive on a motorway at night in the rain. A learner starts in an empty car park, then quiet streets, then traffic. Each
                stage is easy enough to succeed at and just hard enough to teach something. We called our version for agents{" "}
                <strong>academic learning</strong>, and each stage an <strong>academy</strong>.
              </p>
              <p>
                For the plane, the lesson is the checkpoint. In the first academy it doesn&apos;t have to fly through the gate. Getting within{" "}
                <strong>{world.startRadius} metres</strong> earns a reward. Once the plane performs well enough at one academy, it moves up to the next: the zone
                shrinks and the reward grows, until the final academy demands the real thing. Fly through the gate, zero metres of slack.
              </p>
            </div>
            <RadiusSchool math={radiusMath} />
            <div className="cs-prose cs-narrow">
              <h3 className="t-heading-sm">There are two things to tune: how many academies there are and how they&apos;re spaced</h3>
              <p>
                The number of academies <Tex>n</Tex> is a hyperparameter. So is how the zone shrinks between them. With <strong>linear</strong>{" "}
                spacing every step is the same size. With <strong>log decay</strong> the zone tightens sharply at first and gently later. The method
                works with any spacing (normal or beta distributions are natural next candidates); we tested linear and logarithmic.
              </p>
              <p>
                The idea is related to what the literature calls curriculum learning and reward shaping. Its particular twist is that the curriculum is
                written entirely in the reward: the world, the plane and the algorithm stay exactly the same.
              </p>
            </div>
          </div>
        </section>

        {/* -------------------------------------------- Part 5: under the hood */}
        <section className="band band-white" id="ppo">
          <div className="container">
            <div className="cs-part">
              <span className="cs-part-num">05</span>
              <div>
                <span className="eyebrow">Part five · Under the hood</span>
                <h2 className="t-heading-section">Why we chose PPO and what we changed in it</h2>
              </div>
            </div>
            <div className="cs-prose cs-narrow">
              <p>
                The state space here is enormous: continuous position and velocity in a large 3D volume, scattered obstacles and 16 gates. Search
                methods like <Tex>A^*</Tex> would have to plan through it in real time, and model-based RL would need to learn an accurate simulator of the world
                first. So we used a model-free deep RL algorithm, <strong>Proximal Policy Optimization</strong>.
              </p>
              <p>
                PPO is an actor-critic method. The <strong>actor</strong> is the policy that chooses controls. The <strong>critic</strong> estimates how
                good a state is, which lets PPO compute an <strong>advantage</strong>: how much better an action turned out than expected. Its key trick
                is the clip, which stops any single update from changing the pilot too much.
              </p>
            </div>
            <ClipExplainer math={clipMath} />
            <div className="cs-prose cs-narrow">
              <p>
                That stability is exactly what a changing reward needs. Every time the plane graduates to a new academy, the rules shift under it. A
                less careful algorithm could overreact and forget how to fly. PPO&apos;s clip keeps each adjustment small, so the skills from the last
                academy carry into the next.
              </p>
              <p>And the change to PPO itself is tiny. Academic learning is a wrapper, not a new algorithm, which is what makes it portable.</p>
            </div>
            <AlgoDiff>
              <PpoClip />
              <AcademicIterations />
              <ClipDefinition />
            </AlgoDiff>
          </div>
        </section>

        {/* --------------------------------------------------- Part 6: system */}
        <section className="band band-navy on-dark" id="system">
          <div className="container">
            <div className="cs-part">
              <span className="cs-part-num is-dark">06</span>
              <div>
                <span className="eyebrow">Part six · The system</span>
                <h2 className="t-heading-section">One training run, end to end</h2>
              </div>
            </div>
            <div className="cs-prose pd-on-dark cs-narrow fs-on-dark">
              <p>
                Unity simulates the world and its physics, the ML-Agents toolkit connects it to the Python trainer, and the trainer runs PPO in a loop
                of gathering experience and learning from it. The academic learning controller sits beside that loop and rewrites the reward rule as
                training progresses. The checkpoint gates were modelled in Blender; the game and the controller logic are C# in Unity.
              </p>
            </div>
            <SystemFlow stages={flowStages} source={flowSource} />
          </div>
        </section>

        {/* ------------------------------------------------- Part 7: results */}
        <section className="band band-white" id="results">
          <div className="container">
            <div className="cs-part">
              <span className="cs-part-num">07</span>
              <div>
                <span className="eyebrow">Part seven · The results</span>
                <h2 className="t-heading-section">Three planes trained on the same budget</h2>
              </div>
            </div>
            <div className="cs-prose cs-narrow">
              <p>
                We trained three agents for 500,000 steps each, about 17 minutes apiece: academic learning with <strong className="is-roy">linear</strong>{" "}
                academies, academic learning with <strong className="is-lincoln">logarithmic</strong> academies, and{" "}
                <strong>vanilla PPO</strong> with the full penalty system from the start. All three began where every untrained agent begins, near an
                average reward of −1.
              </p>
            </div>
            <TrainingCurves />
            <div className="cs-prose cs-narrow">
              <h3 className="t-heading-sm">The linear curriculum pulled away early and never looked back</h3>
              <p>
                By 200,000 steps the linear-academy plane was already at −0.80, a level vanilla PPO only reached at the very end of its run. It finished
                at <strong className="is-roy">{finals.linear.reward.toFixed(2)}</strong> against <strong>{finals.vanilla.reward.toFixed(2)}</strong>{" "}
                for vanilla PPO. Even in the short 50,000-step trial runs we used to set things up, it led at every checkpoint, finishing at{" "}
                {trial.linear[4].toFixed(2)} against {trial.vanilla[4].toFixed(2)}.
              </p>
              <h3 className="t-heading-sm">Longer flights mean the plane is exploring, not just surviving</h3>
              <p>
                Switch Figure 8 to episode length. An episode ends when the plane crashes or leaves the course, so a longer episode is a plane staying in
                the air and reaching further. The linear agent&apos;s flights grew from 17 to {finals.linear.length.toFixed(0)} steps.
                Vanilla PPO&apos;s flights actually got <em>shorter</em> during its first 200,000 steps, the signature of an agent that has learned to
                fear the world but not yet what to do in it.
              </p>
              <p className="cs-caveat">
                <strong>Not quite like for like.</strong> Each academic run is scored by its own academy&apos;s reward rule, which is more generous
                early on, so its reward curve is partly flattered by the easier test. Episode length doesn&apos;t depend on the reward rule, and it tells
                the same story. Each method was also trained once, so small gaps, like log versus vanilla at the end, are within run-to-run noise.
              </p>
              <h3 className="t-heading-sm">Spacing matters, and the log schedule underdelivered</h3>
              <p>
                The logarithmic curriculum flew longer than vanilla PPO from the very start and led it on reward for most of the run, but by 500,000
                steps the two were level, at {finals.log.reward.toFixed(2)} and {finals.vanilla.reward.toFixed(2)}. My reading is that log decay
                tightens the reward zone hardest in the first academies, exactly when the plane is weakest, which takes away the easy wins that make
                the method work. That&apos;s a hypothesis, not a result, and testing it is the obvious next experiment.
              </p>
            </div>
          </div>
        </section>

        {/* --------------------------------------------------------- Conclusion */}
        <section className="band band-warm" id="paper">
          <div className="container cs-grid">
            <div className="cs-prose">
              <span className="eyebrow">What I learned</span>
              <h2 className="t-heading-section">Change what you reward, not just how you learn</h2>
              <p>
                The most effective change in this project wasn&apos;t a bigger network or a cleverer optimiser. It was the order in which the agent met
                the rules. Shielding the plane from the full penalty system, then reintroducing it step by step, turned 390,000 steps of fear into
                steady progress, with two lines of change to PPO.
              </p>
              <p>Where I&apos;d take it next:</p>
              <ul className="cs-defs">
                <li>
                  <strong>A reward that adapts itself</strong>, using the agent&apos;s behaviour to tune each academy&apos;s reward, not just when to move up.
                </li>
                <li>
                  <strong>Other spacings</strong>, such as normal and beta distributions, to find the shape that keeps reward steady across levels.
                </li>
                <li>
                  <strong>Multiple seeds per method</strong>, so the gaps come with error bars.
                </li>
                <li>
                  <strong>Other algorithms and domains</strong>: the wrapper doesn&apos;t care whether it sits on PPO, SAC or a robot arm.
                </li>
              </ul>
            </div>
            <aside className="cs-method">
              <span className="label-mono">How this was made</span>
              <ul>
                <li>Environment built in Unity with C#, checkpoints modelled in Blender, training through Unity ML-Agents with a TensorFlow backend.</li>
                <li>
                  Training curves are traced from the TensorBoard screenshots in our report, every 10,000 steps. End values are TensorBoard&apos;s
                  printed numbers.
                </li>
                <li>Figures 1, 3, 5 and 7 are explanatory diagrams. Figure 5&apos;s flights are simulated, not training data.</li>
                <li>
                  B.Tech Computer Science and Engineering (Data Science) major project, DJSCE, University of Mumbai, 2023–24. With Vrinda Jikadra,
                  guided by Dr. Kriti Srivastava.
                </li>
              </ul>
              <span className="label-mono" style={{ marginTop: 16 }}>
                References
              </span>
              <ol className="cs-refs">
                <li>
                  Schulman, J., Wolski, F., Dhariwal, P., Radford, A. and Klimov, O. (2017). Proximal policy optimization algorithms. <em>arXiv:1707.06347</em>.
                </li>
                <li>
                  <a href="https://spinningup.openai.com/en/latest/algorithms/ppo.html" target="_blank" rel="noreferrer">
                    OpenAI Spinning Up: Proximal Policy Optimization
                  </a>
                </li>
                <li>
                  Almón-Manzano, L., Pastor-Vargas, R. and Cuadra Troncoso, J. M. (2022). Deep reinforcement learning in agents&apos; training: Unity
                  ML-Agents. <em>IWINAC</em>.
                </li>
                <li>
                  Wang, Y., He, H. and Tan, X. (2020). Truly proximal policy optimization. <em>UAI</em>.
                </li>
                <li>
                  <a href={courseUrl} target="_blank" rel="noreferrer">
                    AI Flight with Unity ML-Agents, Udemy
                  </a>
                </li>
              </ol>
            </aside>
          </div>
        </section>

        <section className="band band-white">
          <div className="container">
            <div className="cta-panel cs-cta">
              <h2 className="t-display">Teach it the way you&apos;d teach a person.</h2>
              <p>Give it easy wins first and the real stakes later. It works for pilots, and it turns out it works for neural networks too.</p>
              <div className="cta-actions">
                <Link className="btn btn-primary btn-lg" href="/projects/wingstinct">
                  <RollText>See Wingstinct</RollText>
                </Link>
                <Link className="btn btn-outline-dark btn-lg" href="/#projects">
                  All projects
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
