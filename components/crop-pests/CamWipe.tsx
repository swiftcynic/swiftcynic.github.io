"use client";

import { useState } from "react";
import { camSamples } from "@/data/crop-pests";

const src = (kind: string, i: number) => `/writing/crop-pests/demo-${kind}-${String(i + 1).padStart(2, "0")}.jpg`;

export default function CamWipe() {
  const [k, setK] = useState(5);
  const [pos, setPos] = useState(50);
  const s = camSamples[k];
  return (
    <figure className="cs-figure">
      <figcaption className="cs-figure-head">
        <span className="label-mono cs-fig-num">Figure 7</span>
        <h3 className="cs-figure-title">Drag to see where the model is looking</h3>
        <p className="cs-figure-dek">
          EigenCAM projects the backbone&apos;s strongest feature pattern back onto the photo. In these maps the hottest areas show as deep blue and
          the coldest as dark red.
        </p>
      </figcaption>
      <div className="pd-cam">
        <div className="pd-cam-stage" style={{ ["--pos" as string]: `${pos}%` }}>
          <img src={src("pred", k)} alt={`Test image ${k + 1}, model prediction: ${s.pred}`} />
          <img className="pd-cam-top" src={src("cam", k)} alt={`Attention map for test image ${k + 1}`} />
          <span className="pd-cam-rule" aria-hidden="true" />
          <span className="pd-cam-label is-left label-mono">Attention</span>
          <span className="pd-cam-label is-right label-mono">Prediction</span>
          <input
            type="range"
            min={0}
            max={100}
            value={pos}
            onChange={(e) => setPos(Number(e.target.value))}
            aria-label="Wipe between the attention map and the prediction"
          />
        </div>
        <div className="pd-cam-side">
          <div className="pd-cam-thumbs" role="radiogroup" aria-label="Choose an image">
            {camSamples.map((c, i) => (
              <button key={i} type="button" role="radio" aria-checked={i === k} className={`pd-cam-thumb${c.ok ? "" : " is-wrong"}`} onClick={() => setK(i)}>
                <img src={src("truth", i)} alt={`Image ${i + 1}: ${c.truth}`} />
              </button>
            ))}
          </div>
          <div className={`pd-cam-card${s.ok ? "" : " is-wrong"}`}>
            <span className="label-mono">Image {k + 1} · {s.ok ? "Correct" : "Wrong"}</span>
            <p className="pd-cam-verdict">
              Labelled <strong>{s.truth}</strong>, predicted <strong>{s.pred}</strong>
            </p>
            <p>{s.note}</p>
          </div>
        </div>
      </div>
      <div className="cs-figure-foot">
        <span className="cs-source">Source: notebook &ldquo;Explainable AI&rdquo; and &ldquo;Demo&rdquo; cells, EigenCAM (grad-cam 1.3.6) on the final model&apos;s backbone.</span>
      </div>
    </figure>
  );
}
