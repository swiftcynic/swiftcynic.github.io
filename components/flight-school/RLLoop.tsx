"use client";

import { Fragment, useEffect, useState } from "react";
import Figure from "./Figure";
import { world } from "@/data/flight-school";

type Step = { key: string; tab: string; title: string; body: string; path: "obs" | "act" | "rew" | "learn" };

const STEPS: Step[] = [
  {
    key: "observe",
    tab: "1 · Observe",
    title: "The plane reads 27 numbers",
    body: "Every decision step, the environment hands the agent a state: 21 LiDAR distances from three fans of rays, plus 6 numbers locating the next checkpoint. No pixels, no map. Just distances and directions.",
    path: "obs",
  },
  {
    key: "decide",
    tab: "2 · Decide",
    title: "A neural network picks the controls",
    body: "The policy network π takes those 27 numbers and outputs a probability for each control. Early in training it is close to random, which is exactly why the first thing the plane learns about is the ground.",
    path: "obs",
  },
  {
    key: "act",
    tab: "3 · Act",
    title: "Five controls move the plane",
    body: `The chosen action goes back into Unity: ${world.actions.join(", ").toLowerCase()}. The physics engine moves the aircraft one tick forward.`,
    path: "act",
  },
  {
    key: "reward",
    tab: "4 · Reward",
    title: "The world answers with a score",
    body: "Pass a checkpoint and the reward is positive. Hit a rock, the ground or the world boundary and it's negative, and the crash ends the episode. That single number is the only feedback the agent ever gets.",
    path: "rew",
  },
  {
    key: "learn",
    tab: "5 · Learn",
    title: "PPO nudges the policy",
    body: "After enough steps are stored, PPO looks back at which actions led to better-than-expected rewards and makes them a little more likely, but never too much at once. Then the loop starts again, millions of times.",
    path: "learn",
  },
];

const PATHS = {
  obs: "M250,110 C330,60 390,60 470,110",
  act: "M470,250 C390,300 330,300 250,250",
  rew: "M250,180 L470,180",
  learn: "M530,70 C530,18 620,18 620,66",
};

export default function RLLoop() {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const s = STEPS[i];

  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setI((v) => (v + 1) % STEPS.length), 4200);
    return () => window.clearTimeout(t);
  }, [i, playing]);

  const pick = (n: number) => {
    setPlaying(false);
    setI(n);
  };

  const hot = (p: Step["path"]) => (s.path === p ? "is-hot" : "");

  return (
    <Figure
      fig="Figure 1"
      title="One turn of the reinforcement learning loop"
      dek="The agent never sees the game the way you do. Step through what happens dozens of times a second while it trains."
      controls={
        <div className="fs-steps" role="tablist" aria-label="Loop step">
          {STEPS.map((st, n) => (
            <button key={st.key} type="button" role="tab" aria-selected={n === i} className="fs-step" onClick={() => pick(n)}>
              {st.tab}
            </button>
          ))}
          <button type="button" className="btn btn-dark fs-play" onClick={() => setPlaying((p) => !p)} aria-pressed={playing}>
            {playing ? "Pause" : "Play"}
          </button>
        </div>
      }
      source="Diagram of the setup described in Chapter 4 and 5 of the report: Unity ML-Agents environment, PPO trainer."
    >
      <div className="fs-loop">
        <svg viewBox="0 0 720 360" className="fs-loop-svg" role="img" aria-label={`${s.title}. ${s.body}`}>
          {/* environment */}
          <g className={`fs-node ${s.key === "act" || s.key === "reward" ? "is-on" : ""}`}>
            <rect x="40" y="70" width="210" height="220" />
            <text x="145" y="118" className="fs-node-k">
              ENVIRONMENT
            </text>
            <text x="145" y="146" className="fs-node-t">
              Unity desert
            </text>
            <text x="145" y="172" className="fs-node-s">
              16 checkpoints
            </text>
            <text x="145" y="192" className="fs-node-s">
              rocks · ground · walls
            </text>
            {/* little plane */}
            <g transform="translate(145,240)" className="fs-node-plane">
              <path d="M-26,0 L22,0 M-4,-16 L6,0 L-4,16 M-24,-7 L-20,0 L-24,7" />
            </g>
          </g>
          {/* agent */}
          <g className={`fs-node ${s.key === "decide" || s.key === "learn" || s.key === "observe" ? "is-on" : ""}`}>
            <rect x="470" y="70" width="210" height="220" />
            <text x="575" y="118" className="fs-node-k">
              AGENT
            </text>
            <text x="575" y="146" className="fs-node-t">
              Policy network <tspan className="tex-var">π</tspan>
            </text>
            {/* tiny network */}
            {[0, 1, 2, 3].map((a) =>
              [0, 1, 2].map((b) => <line key={`${a}${b}`} x1={530} y1={180 + a * 22} x2={575} y2={191 + b * 22} className="fs-net-edge" />),
            )}
            {[0, 1, 2].map((a) =>
              [0, 1].map((b) => <line key={`o${a}${b}`} x1={575} y1={191 + a * 22} x2={620} y2={202 + b * 22} className="fs-net-edge" />),
            )}
            {[0, 1, 2, 3].map((a) => (
              <circle key={`i${a}`} cx={530} cy={180 + a * 22} r={6} className="fs-net-node" />
            ))}
            {[0, 1, 2].map((a) => (
              <circle key={`h${a}`} cx={575} cy={191 + a * 22} r={6} className="fs-net-node" />
            ))}
            {[0, 1].map((a) => (
              <circle key={`o${a}`} cx={620} cy={202 + a * 22} r={6} className="fs-net-node is-out" />
            ))}
          </g>

          {/* arrows */}
          <path d={PATHS.obs} className={`fs-arrow ${hot("obs")}`} markerEnd="url(#fs-head)" />
          <path d={PATHS.act} className={`fs-arrow ${hot("act")}`} markerEnd="url(#fs-head)" />
          <path d={PATHS.rew} className={`fs-arrow is-reward ${hot("rew")}`} markerEnd="url(#fs-head)" />
          <path d={PATHS.learn} className={`fs-arrow is-learn ${hot("learn")}`} markerEnd="url(#fs-head)" />
          <text x="360" y="52" className={`fs-arrow-label ${hot("obs")}`}>
            state <tspan className="tex-var">s</tspan><tspan className="tex-var is-sub" dy="3">t</tspan><tspan dy="-3"> · 27 numbers</tspan>
          </text>
          <text x="360" y="318" className={`fs-arrow-label ${hot("act")}`}>
            action <tspan className="tex-var">a</tspan><tspan className="tex-var is-sub" dy="3">t</tspan><tspan dy="-3"> · 5 controls</tspan>
          </text>
          <text x="360" y="170" className={`fs-arrow-label ${hot("rew")}`}>
            reward <tspan className="tex-var">r</tspan><tspan className="tex-var is-sub" dy="3">t</tspan>
          </text>
          <text x="575" y="14" className={`fs-arrow-label ${hot("learn")}`}>
            PPO update
          </text>

          {/* travelling packet */}
          <circle r="7" className="fs-packet" key={`${s.key}-${i}`}>
            <animateMotion dur="1.4s" repeatCount="indefinite" path={PATHS[s.path]} />
          </circle>
          <defs>
            <marker id="fs-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" className="fs-arrow-head" />
            </marker>
          </defs>
        </svg>
        <div className="fs-loop-text" aria-live="polite">
          <span className="label-mono">{s.tab}</span>
          <h4>{s.title}</h4>
          <p>
            {s.body.split("π").map((part, n) => (
              <Fragment key={n}>
                {n > 0 && <span className="tex-var">π</span>}
                {part}
              </Fragment>
            ))}
          </p>
        </div>
      </div>
    </Figure>
  );
}
