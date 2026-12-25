"use client";

import { useMemo, useState, type ReactNode } from "react";
import Figure, { r2, rng } from "./Figure";
import { Seg } from "@/components/case-study/ChartFrame";
import { academies, world } from "@/data/flight-school";

const W = 720;
const H = 420;
const CX = 300;
const CY = 210;
const PX_PER_M = 3.2;
const RING_M = 4; // half-width of the checkpoint gate, illustrative
const N_FLIGHTS = 80;

// Simulated closest approaches of an untrained plane to the checkpoint: mostly 15 to 65 m away, a few lucky ones close.
const FLIGHTS = (() => {
  const r = rng(7);
  return Array.from({ length: N_FLIGHTS }, () => {
    const u = r();
    // Rounded and turned into unit offsets once, so server and client render identical numbers.
    const d = r2(2 + 66 * Math.pow(u, 0.75));
    const a = r() * Math.PI * 2;
    return { d, ux: r2(Math.cos(a) * 1000) / 1000, uy: r2(Math.sin(a) * 1000) / 1000 };
  });
})();

type Mode = "linear" | "log";

/** Typeset maths, pre-rendered on the server (see Tex.tsx). */
type Props = { math: { n: Record<3 | 5 | 8, ReactNode>; logFormula: ReactNode } };

export default function RadiusSchool({ math }: Props) {
  const [n, setN] = useState(5);
  const [mode, setMode] = useState<Mode>("linear");
  const [level, setLevel] = useState(1);
  const [improve, setImprove] = useState(true);

  const ks = useMemo(() => academies(n, mode, world.startRadius, 0).map(r2), [n, mode]);
  const x = Math.min(level, n);
  const k = ks[x - 1];
  const threshold = Math.max(k, RING_M); // at 0 m the plane has to fly through the gate itself
  // Simulated skill: between levels the plane's approaches tighten. Off = the same untrained plane at every level.
  const skill = improve ? 1 - 0.8 * ((x - 1) / Math.max(1, n - 1)) : 1;
  const pts = FLIGHTS.map((f) => ({ ...f, d: r2(f.d * skill) }));
  const earned = pts.filter((p) => p.d <= threshold).length;
  const vanillaEarned = FLIGHTS.filter((p) => p.d <= RING_M).length;

  const changeN = (v: string) => {
    const nn = Number(v);
    setN(nn);
    setLevel((l) => Math.min(l, nn));
  };

  return (
    <Figure
      fig="Figure 5"
      title="Each academy moves the finish line closer and then slowly pushes it back"
      dek="Each dot is the closest one simulated flight came to a checkpoint. Filled dots earn a reward. Step through the academies: the reward zone shrinks from 50 m to the gate itself."
      controls={
        <div className="fs-school-ctrl">
          <div className="cs-slider">
            <label htmlFor="fs-level" className="label-mono">
              Academy <strong>{x}</strong> of {n} · reward zone <strong>{k < 0.5 ? "0 m (fly through)" : `${k.toFixed(1)} m`}</strong>
            </label>
            <input id="fs-level" type="range" min={1} max={n} step={1} value={x} onChange={(e) => setLevel(Number(e.target.value))} />
          </div>
          <div className="fs-school-segs">
            <Seg
              label="Number of academies"
              value={String(n)}
              onChange={changeN}
              options={[
                { v: "3", label: math.n[3] },
                { v: "5", label: math.n[5] },
                { v: "8", label: math.n[8] },
              ]}
            />
            <Seg
              label="Spacing"
              value={mode}
              onChange={(v) => setMode(v as Mode)}
              options={[
                { v: "linear", label: "Linear" },
                { v: "log", label: "Log decay" },
              ]}
            />
          </div>
          <label className="cs-check">
            <input type="checkbox" checked={improve} onChange={(e) => setImprove(e.target.checked)} />
            Let the plane improve between academies
          </label>
        </div>
      }
      source={
        <>
          Illustration with simulated flights, not training data. The 50 m starting radius and the shrink to 0 m are the report&apos;s example
          (Section 5.3). Linear spacing is the report&apos;s Eqn. 1. The log-decay spacing shown is one reading of the report&apos;s
          &ldquo;logarithmic&rdquo; option, {math.logFormula}; the report doesn&apos;t print that formula.
        </>
      }
    >
      <div className="cs-readout">
        <div>
          <span className="label-mono">Flights rewarded, this academy</span>
          <strong style={{ color: "#eb1600" }}>
            {earned} / {N_FLIGHTS}
          </strong>
        </div>
        <div>
          <span className="label-mono">Vanilla PPO, gate only</span>
          <strong style={{ color: "#5a6f77" }}>
            {vanillaEarned} / {N_FLIGHTS}
          </strong>
        </div>
        <p className="cs-readout-note">
          {x === 1
            ? "Level one is generous. Getting near the checkpoint is enough, so a clumsy plane still collects plenty of positive signal to learn from."
            : x === n
              ? "Final academy: the zone has shrunk to the gate, the same rule vanilla PPO faces from step one. The difference is that this plane got here with practice."
              : improve
                ? "The plane only moves up once it performs well at the current level, so each academy asks for a little more precision from a pilot that's ready for it."
                : "Without improvement, the shrinking zone starves the agent of reward. The schedule only works because learning keeps pace with it."}
        </p>
      </div>
      <div className="fs-school">
        <svg viewBox={`0 0 ${W} ${H}`} className="fs-school-svg" role="img" aria-label={`Academy ${x} of ${n}: ${earned} of ${N_FLIGHTS} simulated flights land inside a ${k.toFixed(1)} metre reward zone.`}>
          <rect width={W} height={H} fill="#f9f7f4" />
          {/* distance rings */}
          {[10, 20, 30, 40, 50, 60].map((m) => (
            <g key={m}>
              <circle cx={CX} cy={CY} r={m * PX_PER_M} className="fs-grid-ring" />
              <text x={CX + m * PX_PER_M + 4} y={CY - 4} className="fs-grid-label">
                {m} m
              </text>
            </g>
          ))}
          {/* reward zone */}
          <circle cx={CX} cy={CY} r={r2(threshold * PX_PER_M)} className="fs-zone" />
          {/* all academy radii, faint */}
          {ks.map((kk, i) => (
            <circle key={i} cx={CX} cy={CY} r={r2(Math.max(kk, RING_M) * PX_PER_M)} className={`fs-zone-step ${i === x - 1 ? "is-on" : ""}`} />
          ))}
          {pts.map((p, i) => {
            const inside = p.d <= threshold;
            return (
              <circle
                key={i}
                cx={r2(CX + p.ux * p.d * PX_PER_M)}
                cy={r2(CY + p.uy * p.d * PX_PER_M)}
                r={5}
                className={`fs-dot ${inside ? "is-in" : ""}`}
              />
            );
          })}
          {/* the gate */}
          <rect x={CX - 4} y={CY - RING_M * PX_PER_M * 2.2} width={8} height={RING_M * PX_PER_M * 4.4} className="fs-gate" />
          <text x={CX} y={CY + RING_M * PX_PER_M * 2.2 + 18} className="fs-cp-label">
            GATE
          </text>

          {/* staircase of the schedule */}
          <g transform="translate(548,40)">
            <text x={0} y={0} className="fs-stair-k">
              REWARD ZONE PER ACADEMY
            </text>
            {ks.map((kk, i) => {
              const bw = r2(Math.min(26, 130 / n - 4));
              const h = r2((kk / 50) * 280);
              return (
                <g key={i} transform={`translate(${i * (bw + 4)},0)`} onClick={() => setLevel(i + 1)} style={{ cursor: "pointer" }}>
                  <rect x={0} y={300 - Math.max(h, 2)} width={bw} height={Math.max(h, 2)} className={`fs-stair ${i === x - 1 ? "is-on" : ""}`} />
                  <text x={bw / 2} y={318} className="fs-stair-n">
                    {i + 1}
                  </text>
                </g>
              );
            })}
            <text x={0} y={344} className="fs-stair-k">
              ACADEMY →
            </text>
          </g>
        </svg>
      </div>
    </Figure>
  );
}
