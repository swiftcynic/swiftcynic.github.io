"use client";

import { useState } from "react";
import { testResults, type Outcome } from "@/data/crop-pests";

type Filter = "all" | Outcome;
const outcomeLabel: Record<Outcome, string> = { right: "Right", partial: "Partly found", wrong: "Wrong label", missed: "Missed" };
const n = (i: number) => String(i + 1).padStart(2, "0");

export default function ResultsGrid() {
  const [view, setView] = useState<"pred" | "truth">("pred");
  const [filter, setFilter] = useState<Filter>("all");
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});
  const counts = testResults.reduce<Record<string, number>>((a, r) => ((a[r.outcome] = (a[r.outcome] ?? 0) + 1), a), {});

  return (
    <figure className="cs-figure">
      <figcaption className="cs-figure-head">
        <span className="label-mono cs-fig-num">Figure 6</span>
        <h3 className="cs-figure-title">24 test images, graded</h3>
        <p className="cs-figure-dek">
          Tap any image to flip between the model&apos;s answer and the human label. Red boxes are guesses below the 0.75 confidence threshold, and a red
          frame means the model found nothing at all.
        </p>
      </figcaption>
      <div className="cs-figure-bar">
        <div className="cs-controls">
          <div className="cs-seg" role="radiogroup" aria-label="Show">
            {(["pred", "truth"] as const).map((v) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={view === v}
                className="cs-seg-btn"
                onClick={() => {
                  setView(v);
                  setFlipped({});
                }}
              >
                {v === "pred" ? "Model's answer" : "Ground truth"}
              </button>
            ))}
          </div>
        </div>
        <div className="pd-filters" role="radiogroup" aria-label="Filter by outcome">
          {(["all", "right", "partial", "wrong", "missed"] as Filter[]).map((f) => (
            <button key={f} type="button" role="radio" aria-checked={filter === f} className={`pd-filter is-${f}`} onClick={() => setFilter(f)}>
              {f === "all" ? "All" : outcomeLabel[f]} <span>{f === "all" ? testResults.length : counts[f] ?? 0}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="pd-results">
        {testResults.map((r, i) => {
          if (filter !== "all" && r.outcome !== filter) return null;
          const showTruth = (view === "truth") !== !!flipped[i];
          return (
            <button
              key={i}
              type="button"
              className={`pd-result is-${r.outcome}`}
              onClick={() => setFlipped({ ...flipped, [i]: !flipped[i] })}
              aria-label={`Image ${i + 1}: labelled ${r.truth}, model said ${r.pred}. Showing ${showTruth ? "ground truth" : "model answer"}.`}
            >
              <span className="pd-result-img">
                <img src={`/writing/crop-pests/test-${showTruth ? "truth" : "pred"}-${n(i)}.jpg`} alt="" loading="lazy" />
                <span className="pd-result-tag label-mono">{showTruth ? "Truth" : "Model"}</span>
              </span>
              <span className="pd-result-meta">
                <span className="label-mono">
                  {n(i)} · <b>{outcomeLabel[r.outcome]}</b>
                </span>
                <span className="pd-result-line">
                  {r.truth} → <strong>{r.pred}</strong>
                </span>
                {r.note && <span className="pd-result-note">{r.note}</span>}
              </span>
            </button>
          );
        })}
      </div>
      <div className="cs-figure-foot">
        <span className="cs-source">Source: the notebook&apos;s final model (run 05, epoch 50) on the first 24 images of a shuffled test batch, threshold 0.75.</span>
      </div>
    </figure>
  );
}
