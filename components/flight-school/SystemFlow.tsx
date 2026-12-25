"use client";

import { useState, type ReactNode } from "react";

export type Stage = { k: string; title: ReactNode; items: ReactNode[]; body: ReactNode; isNew?: boolean };

export default function SystemFlow({ stages, source }: { stages: Stage[]; source: ReactNode }) {
  const [i, setI] = useState(3);
  const s = stages[i];
  return (
    <figure className="fs-flow">
      <figcaption className="fs-flow-head">
        <span className="label-mono">Figure 7</span>
        <h3>PPO with an academic learning controller</h3>
        <p>The report&apos;s system flowchart, redrawn. Select a stage.</p>
      </figcaption>
      <div className="fs-flow-row" role="tablist" aria-label="Training stage">
        {stages.map((st, n) => (
          <button
            key={st.k}
            type="button"
            role="tab"
            aria-selected={n === i}
            className={`fs-flow-stage ${st.isNew ? "is-new" : ""}`}
            onClick={() => setI(n)}
          >
            <span className="fs-flow-k">{st.k}</span>
            <strong>{st.title}</strong>
            <ul>
              {st.items.map((it, j) => (
                <li key={j}>{it}</li>
              ))}
            </ul>
            {st.isNew && <span className="fs-flow-badge">NEW</span>}
          </button>
        ))}
      </div>
      <p className="fs-flow-body" aria-live="polite">
        <span className="label-mono">{s.title}</span>
        {s.body}
      </p>
      <span className="fs-flow-src">{source}</span>
    </figure>
  );
}
