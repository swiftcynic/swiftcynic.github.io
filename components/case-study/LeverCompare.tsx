"use client";

import { useState } from "react";
import { levers } from "@/data/piece-rates";

export default function LeverCompare() {
  const [i, setI] = useState(0);
  const l = levers[i];
  return (
    <div className="cs-levers">
      <div className="tabs cs-lever-tabs" role="tablist" aria-label="Five levers">
        {levers.map((x, k) => (
          <button key={x.key} role="tab" aria-selected={k === i} className="tab" onClick={() => setI(k)}>
            <span className="cs-tab-num">0{k + 1}</span> {x.title}
          </button>
        ))}
      </div>
      <div className="cs-lever-panel" role="tabpanel" key={l.key}>
        <p className="cs-lever-q">
          <span className="label-mono">The worker&apos;s question</span>
          &ldquo;{l.question}&rdquo;
        </p>
        <div className="cs-lever-cols">
          <div className="cs-lever-card is-lincoln">
            <span className="label-mono">Lincoln Electric</span>
            <p>{l.lincoln}</p>
            <span className="cs-cite">{l.lincolnCite}</span>
          </div>
          <div className="cs-lever-card is-roy">
            <span className="label-mono">Roy&apos;s machine shop</span>
            <p>{l.roy}</p>
            <span className="cs-cite">{l.royCite}</span>
          </div>
        </div>
        <div className="cs-lever-foot">
          <p className="cs-lever-take">{l.takeaway}</p>
          <div className="cs-lever-nav">
            <button type="button" className="cs-round" aria-label="Previous lever" onClick={() => setI((i + levers.length - 1) % levers.length)}>
              ←
            </button>
            <span className="label-mono">
              {i + 1} / {levers.length}
            </span>
            <button type="button" className="cs-round cs-round-next" aria-label="Next lever" onClick={() => setI((i + 1) % levers.length)}>
              →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
