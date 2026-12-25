"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { milestones, type Field, type Milestone } from "@/data/milestones";
import { Database, EarlyComputer, Magnifier, Robot } from "./SpiralArt";

// Hero visual: 80 years of computing wound into one spiral, 25 years to a turn.
// AI milestones stand on the outside of the line and data engineering on the inside, so the
// two stories can be told apart by position as well as colour. It is plain SVG, so it scales with its panel.

const SIZE = 580;
const HEIGHT = 552; // the spiral reaches less far down than it does up
const C = SIZE / 2;
const START = 1945;
const END = 2027;
const YEARS_PER_TURN = 25;
const INNER = 112;
const PITCH = 48; // distance between one turn and the next
const LANE = 13; // how far a dot stands off the line
const STEP_MS = 3600;
const DRAW_MS = 1000;

const FIELD_NAME: Record<Field, string> = { origin: "Computing", data: "Data engineering", ai: "AI" };

const n = (v: number) => Number(v.toFixed(1));
const radius = (year: number) => INNER + (PITCH * (year - START)) / YEARS_PER_TURN;
const angle = (year: number) => ((year - START) / YEARS_PER_TURN) * 2 * Math.PI;

function point(year: number, offset = 0) {
  const r = radius(year) + offset;
  return { x: n(C + r * Math.sin(angle(year))), y: n(C - r * Math.cos(angle(year))) };
}

/** Path that follows the spiral between two years, at a fixed distance from the line. */
function along(from: number, to: number, offset = 0) {
  const steps = Math.max(2, Math.ceil(Math.abs(to - from) * 5));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const p = point(from + ((to - from) * i) / steps, offset);
    return `${i ? "L" : "M"}${p.x} ${p.y}`;
  }).join("");
}

/** True where text that runs clockwise would be upside down. */
const isUpsideDown = (year: number) => Math.cos(angle(year)) < 0;
const yearsFor = (length: number, year: number, offset: number) => (length / (2 * Math.PI * (radius(year) + offset))) * YEARS_PER_TURN;

const laneOf = (m: Milestone) => (m.field === "data" ? -LANE : LANE);

/** Curved baseline for a label that starts beside its dot and reads left to right. */
function labelPath(m: Milestone) {
  const lane = laneOf(m);
  const gap = yearsFor(9, m.at, lane);
  const reach = yearsFor(130, m.at, lane);
  const dir = m.labelBefore ? -1 : 1;
  const near = m.at + dir * gap;
  const far = m.at + dir * reach;
  const flip = isUpsideDown(m.at + dir * reach * 0.35);
  const offset = lane + (flip ? 3.8 : -3.8); // centres the letters on the lane
  const forwards = m.labelBefore === true ? flip : !flip; // does the text lead away from the dot?
  return { d: forwards ? along(near, far, offset) : along(far, near, offset), anchor: forwards ? "start" : "end" };
}

const marks = milestones.map((m) => ({ m, base: point(m.at), dot: point(m.at, laneOf(m)), label: labelPath(m) }));

const decades = [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020].map((year) => {
  const w = yearsFor(20, year, 0);
  const flip = isUpsideDown(year);
  const half = yearsFor(15, year, 0);
  return { year, gap: along(year - half, year + half), d: flip ? along(year + w, year - w, 3.4) : along(year - w, year + w, -3.4) };
});

const track = along(START, END);
const firstStretch = along(START, milestones[0].at);

export default function MilestoneSpiral() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const active = milestones[index];
  const lit = useRef<SVGPathElement>(null);
  const drawn = useRef({ index: 0, year: milestones[0].at }); // where the highlight has got to

  // Play by default, unless the visitor prefers reduced motion.
  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % milestones.length), STEP_MS);
    return () => clearInterval(timer);
  }, [playing]);

  // Light the line up from the centre outwards. Moving on to the next milestone carries on from
  // the last one, and any other jump draws the line again from its beginning.
  useEffect(() => {
    const path = lit.current;
    if (!path || drawn.current.index === index) return;
    const target = milestones[index].at;
    const from = index === drawn.current.index + 1 ? drawn.current.year : START;
    drawn.current.index = index;

    const draw = (year: number) => {
      drawn.current.year = year;
      path.setAttribute("d", along(START, year));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(target);
      return;
    }
    let frame = 0;
    let began: number | null = null;
    const tick = (now: number) => {
      began ??= now;
      const t = Math.min(1, (now - began) / DRAW_MS);
      draw(from + (target - from) * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [index]);

  function pick(i: number) {
    setPlaying(false);
    setIndex((i + milestones.length) % milestones.length);
  }

  function onPointer(e: PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * SIZE;
    const py = ((e.clientY - box.top) / box.height) * HEIGHT;
    // Fingers need a larger target than a mouse does.
    let bestDist = e.pointerType === "mouse" ? 14 : 34;
    let best = -1;
    marks.forEach(({ dot }, i) => {
      const dist = Math.hypot(dot.x - px, dot.y - py);
      if (dist < bestDist) {
        best = i;
        bestDist = dist;
      }
    });
    if (best >= 0) pick(best);
  }

  return (
    <figure className="spiral" aria-label="Timeline of data engineering and artificial intelligence since 1945">
      {/* Notes for someone seeing the chart for the first time. They overlap the edges of the panel,
          and the drawing for a field lifts while one of its milestones is showing. */}
      <div className="spiral-note intro">
        <EarlyComputer />
        <div>
          <strong>The story of data engineering and AI</strong>
          <p>It starts at the centre in 1945 and winds outwards to today.</p>
        </div>
      </div>

      <div className="spiral-stage">
        <svg viewBox={`0 0 ${SIZE} ${HEIGHT}`} aria-hidden="true" onPointerMove={(e) => e.pointerType === "mouse" && onPointer(e)} onPointerDown={onPointer}>
          <path className="spiral-track" d={track} />
          <path ref={lit} className="spiral-past" d={firstStretch} />

          {decades.map(({ year, gap, d }) => (
            <g key={year}>
              <path className="spiral-gap" d={gap} />
              <path id={`decade-${year}`} d={d} fill="none" />
              <text className="spiral-decade">
                <textPath href={`#decade-${year}`} startOffset="50%" textAnchor="middle">
                  {year}
                </textPath>
              </text>
            </g>
          ))}

          {marks.map(({ m, base, dot, label }, i) => (
            <g key={m.title} className={`spiral-mark ${m.field} ${i === index ? "active" : ""}`}>
              <line x1={base.x} y1={base.y} x2={dot.x} y2={dot.y} />
              <circle cx={dot.x} cy={dot.y} r={i === index ? 7 : 4.5} />
              <path id={`milestone-${i}`} d={label.d} fill="none" />
              <text onPointerEnter={() => pick(i)}>
                <textPath href={`#milestone-${i}`} startOffset={label.anchor === "start" ? "0%" : "100%"} textAnchor={label.anchor as "start" | "end"}>
                  {m.short}
                </textPath>
              </text>
            </g>
          ))}

          <text className="spiral-year" x={C} y={C + 18} textAnchor="middle">
            {Math.floor(active.at)}
          </text>
        </svg>

        <div className="spiral-notes">
          <div className={`spiral-note data ${active.field === "data" ? "active" : ""}`}>
            <Database />
            <p>
              <b>Data engineering</b> is in blue, inside the line.
            </p>
          </div>
          <div className={`spiral-note ai ${active.field === "ai" ? "active" : ""}`}>
            <Robot />
            <p>
              <b>AI</b> is in red, outside the line.
            </p>
          </div>
          <div className="spiral-note hint">
            <Magnifier />
            <p>Pick any dot to read its story.</p>
          </div>
        </div>
      </div>

      <figcaption>
        <div className="spiral-bar">
          <span className={`label-mono ${active.field}`}>
            {FIELD_NAME[active.field]}, {Math.floor(active.at)}
          </span>
          <div className="spiral-controls">
            <button type="button" aria-label="Previous milestone" onClick={() => pick(index - 1)}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
            </button>
            <button type="button" aria-label={playing ? "Pause the timeline" : "Play the timeline"} onClick={() => setPlaying((p) => !p)}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d={playing ? "M5.5 3v10M10.5 3v10" : "M5 3l8 5-8 5z"} /></svg>
            </button>
            <button type="button" aria-label="Next milestone" onClick={() => pick(index + 1)}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
            </button>
          </div>
        </div>
        <div className="spiral-readout" aria-live={playing ? "off" : "polite"}>
          <strong>{active.title}</strong>
          <p>{active.text}</p>
        </div>
      </figcaption>
    </figure>
  );
}
