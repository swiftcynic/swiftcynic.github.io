"use client";

import { useState } from "react";
import ChartFrame, { Seg } from "@/components/case-study/ChartFrame";
import { axis, useChart } from "@/components/case-study/chartKit";
import { curves, runs, type RunKey } from "@/data/crop-pests";

type Metric = "ap" | "ap50" | "ar";
const metricLabel: Record<Metric, string> = { ap: "mAP@[.50:.95]", ap50: "mAP@50", ar: "Recall (AR@100)" };
const shown = runs.filter((r) => r.key !== "big");
const epochs = Array.from({ length: 10 }, (_, i) => `${i + 1}`);

export default function ExperimentCurves() {
  const [metric, setMetric] = useState<Metric>("ap50");
  const [on, setOn] = useState<Record<string, boolean>>({ rgb: true, gray: true, mobilenet: true, aug: true });

  const { chartRef, canvasRef } = useChart(() => ({
    type: "line",
    data: {
      labels: epochs,
      datasets: shown.map((r) => ({
        label: r.short,
        data: curves[r.key][metric],
        borderColor: r.color,
        backgroundColor: r.color,
        borderWidth: r.key === "mobilenet" ? 3 : 2,
        pointRadius: 3,
        pointHoverRadius: 6,
        tension: 0.25,
      })),
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      scales: {
        x: axis({ title: { display: true, text: "Epoch", color: "#5a6f77" } }),
        y: axis({ beginAtZero: true, suggestedMax: 0.7, ticks: { stepSize: 0.1, callback: (v: number | string) => Number(v).toFixed(1) } }),
      },
      plugins: {
        tooltip: {
          callbacks: {
            title: (items) => `Epoch ${items[0].label}`,
            label: (ctx) => ` ${ctx.dataset.label}: ${Number(ctx.parsed.y).toFixed(3)}`,
          },
        },
      },
    },
  }));

  const changeMetric = (m: Metric) => {
    setMetric(m);
    const ch = chartRef.current;
    if (!ch) return;
    shown.forEach((r, i) => (ch.data.datasets[i].data = curves[r.key][m]));
    ch.update();
  };
  const toggle = (k: RunKey) => {
    const next = { ...on, [k]: !on[k] };
    setOn(next);
    const ch = chartRef.current;
    if (!ch) return;
    shown.forEach((r, i) => ch.setDatasetVisibility(i, next[r.key]));
    ch.update();
  };

  return (
    <ChartFrame
      fig="Figure 3"
      title="Each of the four runs trained for ten epochs and one came out clearly ahead"
      dek="Same 1,149 training images every time. Switch the metric, or tap a run to hide it."
      controls={
        <Seg
          label="Metric"
          value={metric}
          onChange={changeMetric}
          options={[
            { v: "ap50", label: "mAP@50" },
            { v: "ap", label: "mAP@[.50:.95]" },
            { v: "ar", label: "Recall" },
          ]}
        />
      }
      legend={
        <div className="pd-toggles">
          {shown.map((r) => (
            <button key={r.key} type="button" className="pd-toggle" aria-pressed={on[r.key]} onClick={() => toggle(r.key)}>
              <i style={{ background: r.color }} />
              {r.short}
            </button>
          ))}
        </div>
      }
      height={400}
      source={`Source: COCO evaluation on the validation subset (109 images) after every epoch. Showing ${metricLabel[metric]}.`}
      table={{
        head: ["Epoch", ...shown.map((r) => r.short)],
        rows: epochs.map((e, i) => [e, ...shown.map((r) => curves[r.key][metric][i].toFixed(3))]),
      }}
    >
      <canvas ref={canvasRef} role="img" aria-label="Line chart of validation accuracy per epoch for four training runs" />
    </ChartFrame>
  );
}
