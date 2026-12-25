"use client";

import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "./chartKit";

type Loop = { key: string; name: string; tag: string; color: string; steps: string[][]; center: string[] };

const loops: Loop[] = [
  {
    key: "roy",
    name: "Roy's machine shop",
    tag: "Vicious circle",
    color: "#eb1600",
    steps: [
      ["Work at", "full speed"],
      ["Earn more", "than $1.25/h"],
      ["Methods Dept", "retimes the job"],
      ["Price cut:", "same effort pays less"],
    ],
    center: ["Lesson learned:", "hide capacity,", "hold at quota"],
  },
  {
    key: "lincoln",
    name: "Lincoln Electric",
    tag: "Virtuous circle",
    color: "#016bc1",
    steps: [
      ["Work at", "full speed"],
      ["Earn more:", "price is protected"],
      ["Costs fall,", "prices fall, sales grow"],
      ["Bigger bonus pool,", "jobs guaranteed"],
    ],
    center: ["Lesson learned:", "effort pays now", "and later"],
  },
];

const R = 150;
const CX = 200;
const CY = 200;
const ANG = [-90, 0, 90, 180];
// Rounded to 2 decimals: Node and the browser can differ in the last digit of Math.cos / sin,
// which would make the server HTML and the client props disagree (hydration warning).
const r2 = (v: number) => Math.round(v * 100) / 100;
const pt = (deg: number, r = R) => [r2(CX + r * Math.cos((deg * Math.PI) / 180)), r2(CY + r * Math.sin((deg * Math.PI) / 180))];
const arc = (a: number, b: number) => {
  const [x1, y1] = pt(a + 27);
  const [x2, y2] = pt(b - 27);
  return `M ${x1} ${y1} A ${R} ${R} 0 0 1 ${x2} ${y2}`;
};

function LoopSvg({ loop, step }: { loop: Loop; step: number }) {
  return (
    <svg viewBox="-24 10 448 380" className="cs-loop-svg" role="img" aria-label={`${loop.name}: ${loop.steps.map((s) => s.join(" ")).join(", then ")}`}>
      <defs>
        <marker id={`ah-${loop.key}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill={loop.color} />
        </marker>
        <marker id={`ah-${loop.key}-off`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="#c4ccd6" />
        </marker>
      </defs>
      {ANG.map((a, i) => {
        const on = step === i;
        return (
          <path
            key={a}
            d={arc(a, ANG[(i + 1) % 4] + (i === 3 ? 360 : 0))}
            fill="none"
            stroke={on ? loop.color : "#c4ccd6"}
            strokeWidth={on ? 2.5 : 1.5}
            markerEnd={`url(#ah-${loop.key}${on ? "" : "-off"})`}
            className="cs-loop-arc"
          />
        );
      })}
      {ANG.map((a, i) => {
        const [x, y] = pt(a);
        const on = step === i || step === (i + 3) % 4;
        const lit = step === i;
        return (
          <g key={a} className="cs-loop-node" transform={`translate(${x} ${y})`}>
            <rect x={-68} y={-25} width={136} height={50} fill={lit ? loop.color : "#ffffff"} stroke={on ? loop.color : "#dce0e2"} strokeWidth={1.5} />
            {loop.steps[i].map((line, k) => (
              <text key={k} x={0} y={k === 0 ? -4 : 13} textAnchor="middle" className="cs-loop-text" fill={lit ? "#ffffff" : "#1b3139"} fontWeight={k === 0 ? 600 : 400}>
                {line}
              </text>
            ))}
          </g>
        );
      })}
      {loop.center.map((line, k) => (
        <text key={k} x={CX} y={CY - 14 + k * 17} textAnchor="middle" className={k === 0 ? "cs-loop-center-k" : "cs-loop-center"} fill={k === 0 ? "#5a6f77" : loop.color}>
          {line}
        </text>
      ))}
    </svg>
  );
}

export default function IncentiveLoops() {
  const [step, setStep] = useState(-1);
  const [running, setRunning] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Auto-run once when the diagram scrolls into view.
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    const io = new IntersectionObserver((e) => {
      if (e.some((x) => x.isIntersecting)) {
        setRunning(true);
        io.disconnect();
      }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return;
    let n = 0;
    setStep(0);
    const id = window.setInterval(() => {
      n += 1;
      if (n >= 8) {
        window.clearInterval(id);
        setRunning(false);
        setStep(-1);
        return;
      }
      setStep(n % 4);
    }, 1100);
    return () => window.clearInterval(id);
  }, [running]);

  return (
    <div className="cs-loops" ref={ref}>
      <div className="cs-loops-head">
        <div>
          <span className="label-mono cs-fig-num">FIG. 09 · THE FEEDBACK LOOP</span>
          <h3 className="cs-figure-title">Same first step, opposite lessons</h3>
          <p className="cs-figure-dek">Both loops start with a worker going flat out. What the system does next teaches them whether to do it again.</p>
        </div>
        <div className="cs-loops-ctrl">
          <button type="button" className="btn btn-dark" onClick={() => setRunning((r) => !r)}>
            {running ? "Stop" : "Run both loops"}
          </button>
          <div className="cs-steps" role="group" aria-label="Step through">
            {[0, 1, 2, 3].map((i) => (
              <button key={i} type="button" aria-pressed={step === i} onClick={() => (setRunning(false), setStep(i))}>
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="cs-loops-grid">
        {loops.map((l) => (
          <div key={l.key} className="cs-loop">
            <div className="cs-loop-title">
              <span className="label-mono" style={{ color: l.color }}>
                {l.tag}
              </span>
              <strong>{l.name}</strong>
            </div>
            <LoopSvg loop={l} step={step} />
            <ol className="cs-loop-list">
              {l.steps.map((s, k) => (
                <li key={k} className={step === k ? "is-on" : ""} style={step === k ? { background: l.color, borderColor: l.color } : undefined}>
                  <span className="label-mono">{k + 1}</span> {s.join(" ")}
                </li>
              ))}
              <li className="cs-loop-list-end" style={{ color: l.color }}>
                ↻ {l.center.slice(1).join(" ")}
              </li>
            </ol>
          </div>
        ))}
      </div>
      <p className="cs-source">Diagram drawn from Roy (1952, pp. 430–431) and Fast &amp; Berg (1975, pp. 5–7; Exhibit 4).</p>
    </div>
  );
}
