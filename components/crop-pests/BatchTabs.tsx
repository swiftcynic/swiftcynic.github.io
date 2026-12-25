"use client";

import { useState } from "react";
import { batches } from "@/data/crop-pests";

const img = (set: string, i: number) => `/writing/crop-pests/train-${set}-${String(i).padStart(2, "0")}.jpg`;

export default function BatchTabs() {
  const [k, setK] = useState(0);
  const b = batches[k];
  return (
    <figure className="cs-figure">
      <figcaption className="cs-figure-head">
        <span className="label-mono cs-fig-num">Figure 2</span>
        <h3 className="cs-figure-title">What the model actually sees</h3>
        <p className="cs-figure-dek">The same pipeline, four ways of feeding it. Each tab is a real training batch pulled straight from the data loader.</p>
      </figcaption>
      <div className="tabs pd-tabs" role="tablist" aria-label="Input setting">
        {batches.map((x, i) => (
          <button key={x.key} role="tab" aria-selected={i === k} className="tab" onClick={() => setK(i)}>
            {x.label}
          </button>
        ))}
      </div>
      <p className="pd-tab-note" role="tabpanel">
        {b.note}
      </p>
      <div className="pd-batch">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <img key={`${b.key}-${i}`} src={img(b.key, i)} alt={`Training sample ${i}, ${b.label.toLowerCase()} setting, with its labelled boxes`} loading="lazy" />
        ))}
      </div>
      <div className="cs-figure-foot">
        <span className="cs-source">Source: notebook output of frcnn-utils&apos; plot_images on one batch of 16; six shown. Batches are shuffled, so the photos differ per tab.</span>
      </div>
    </figure>
  );
}
