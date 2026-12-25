"use client";

import { useState } from "react";
import ChartFrame, { Key, Seg } from "@/components/case-study/ChartFrame";
import { C, axis, note, useChart } from "@/components/case-study/chartKit";
import { curves } from "@/data/crop-pests";

const big = curves.big;
const labels = big.ap.map((_, i) => `${i + 1}`);
type Metric = "ap50" | "ap" | "ar";

export default function BigRun() {
  const [metric, setMetric] = useState<Metric>("ap50");
  const { chartRef, canvasRef } = useChart(() => ({
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Training loss",
          data: big.loss,
          yAxisID: "loss",
          borderColor: C.subtle,
          backgroundColor: C.subtle,
          borderWidth: 2,
          borderDash: [5, 4],
          pointRadius: 0,
          tension: 0.2,
        },
        {
          label: "Validation",
          data: big[metric],
          yAxisID: "score",
          borderColor: C.roy,
          backgroundColor: C.roy,
          borderWidth: 3,
          pointRadius: 0,
          pointHoverRadius: 5,
          tension: 0.2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      scales: {
        x: axis({ title: { display: true, text: "Epoch", color: C.muted }, ticks: { maxTicksLimit: 11 } }),
        score: axis({ position: "left", min: 0, max: 0.7, title: { display: true, text: "Validation score", color: C.roy } }),
        loss: axis({ position: "right", min: 0, max: 1.4, grid: { display: false }, title: { display: true, text: "Training loss", color: C.muted } }),
      },
      plugins: {
        tooltip: {
          callbacks: {
            title: (items) => `Epoch ${items[0].label}`,
            label: (ctx) => ` ${ctx.dataset.label}: ${Number(ctx.parsed.y).toFixed(3)}`,
          },
        },
        annotation: {
          annotations: {
            plateau: {
              type: "box",
              xMin: 19 - 1,
              xMax: 49,
              backgroundColor: "rgba(27, 49, 57, 0.05)",
              borderWidth: 0,
              label: {
                ...note({ backgroundColor: "rgba(0,0,0,0)" }),
                display: true,
                content: ["Epochs 19–50: loss falls 35%,", "validation doesn't move"],
                position: { x: "center", y: "end" },
              },
            },
          },
        },
      },
    },
  }));

  const change = (m: Metric) => {
    setMetric(m);
    const ch = chartRef.current;
    if (!ch) return;
    ch.data.datasets[1].data = big[m];
    ch.update();
  };

  return (
    <ChartFrame
      fig="Figure 5"
      title="The last 30 epochs didn't improve the model at all"
      dek="Five times the data and five times the epochs. Validation mAP@50 stopped climbing around epoch 17 and wobbled between 0.60 and 0.63 for the rest, while the training loss kept sliding. That gap is what a model starting to memorise looks like."
      controls={
        <Seg
          label="Validation metric"
          value={metric}
          onChange={change}
          options={[
            { v: "ap50", label: "mAP@50" },
            { v: "ap", label: "mAP@[.50:.95]" },
            { v: "ar", label: "Recall" },
          ]}
        />
      }
      legend={
        <>
          <Key color={C.roy} label="Validation" kind="line" />
          <Key color={C.subtle} label="Training loss (right axis)" kind="line" />
        </>
      }
      height={400}
      source="Source: run 05 training log, COCO evaluation on the 50% validation subset (547 images) after every epoch. About 1 min 50 s per epoch, 92 minutes in total."
      table={{
        head: ["Epoch", "Loss", "mAP@50", "mAP@[.50:.95]", "Recall"],
        rows: labels.map((e, i) => [e, big.loss[i].toFixed(3), big.ap50[i].toFixed(3), big.ap[i].toFixed(3), big.ar[i].toFixed(3)]),
      }}
    >
      <canvas ref={canvasRef} role="img" aria-label="Line chart of training loss falling while validation accuracy stays flat over 50 epochs" />
    </ChartFrame>
  );
}
