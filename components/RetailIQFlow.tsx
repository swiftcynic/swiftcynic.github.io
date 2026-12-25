"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { phaseNames, retailiqStages } from "@/data/retailiq-stages";
import { scenes } from "./RetailIQScenes";

// Featured panel for RetailIQ. Picking a step on the right swaps the project text on the left for a
// short animation of that step, which plays once and then rests on its result.

const PHASE_MS = 4200;

export default function RetailIQFlow({ steps, overview, actions }: { steps: string[]; overview: ReactNode; actions: ReactNode }) {
  const [step, setStep] = useState<number | null>(null);
  const [run, setRun] = useState(0); // changes on every pick, so picking a step again replays it
  const copy = useRef<HTMLDivElement>(null);

  function pick(next: number | null) {
    setStep(next);
    setRun((r) => r + 1);
    // On small screens the animation sits above the list, so bring it back into view.
    const box = copy.current;
    if (next !== null && box && box.getBoundingClientRect().top < 0) {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      box.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
    }
  }

  return (
    <article className="platform-panel">
      <div className="platform-panel-copy" ref={copy}>
        <div className="rq-swap">
          <div className="rq-overview" data-hidden={step !== null} inert={step !== null}>
            {overview}
          </div>
          {step !== null && <Player key={run} step={step} total={steps.length} onPick={pick} />}
        </div>
        {actions}
      </div>
      <div className="platform-panel-visual">
        <div className="rq-steps">
          <span className="label-mono">How data flows</span>
          <p className="t-body-sm">Select a step to see what happens to the data.</p>
          <ol className="stage-list">
            {steps.map((s, i) => (
              <li key={s}>
                <button type="button" aria-pressed={step === i} onClick={() => pick(i)}>
                  <span className="stage-num">{String(i + 1).padStart(2, "0")}</span>
                  {s}
                  <span className="rq-arrow" aria-hidden>→</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </article>
  );
}

function Player({ step, total, onPick }: { step: number; total: number; onPick: (step: number | null) => void }) {
  const [phase, setPhase] = useState(0);
  const [playing, setPlaying] = useState(true);
  const Scene = scenes[step];
  const { title, phases } = retailiqStages[step];

  useEffect(() => {
    // With reduced motion the visitor moves through the three parts by hand.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => (phase < 2 ? setPhase(phase + 1) : setPlaying(false)), PHASE_MS);
    return () => clearTimeout(timer);
  }, [playing, phase]);

  return (
    <div className="rq-player">
      <div className="rq-bar-top label-mono">
        <span>Step {step + 1} of {total}, with example numbers</span>
        <button type="button" onClick={() => onPick(null)}>Close</button>
      </div>
      <h3 className="t-heading-sm">{title}</h3>
      <svg className="rq-scene" viewBox="-6 -4 412 196" role="img" aria-label={phases[phase]}>
        <Scene phase={phase} />
      </svg>
      <div className="rq-phases">
        {phaseNames.map((name, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === phase}
            className={i < phase ? "done" : i === phase ? (playing ? "running" : "done") : undefined}
            style={{ animationDuration: `${PHASE_MS}ms` }}
            onClick={() => {
              setPlaying(false);
              setPhase(i);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <p className="rq-caption" aria-live="polite">{phases[phase]}</p>
      <div className="rq-links">
        <button type="button" onClick={() => onPick(step)}>Play again</button>
        {step < total - 1 && <button type="button" onClick={() => onPick(step + 1)}>Next step →</button>}
      </div>
    </div>
  );
}
