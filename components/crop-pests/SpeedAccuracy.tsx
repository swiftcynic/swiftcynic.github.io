"use client";

import ChartFrame from "@/components/case-study/ChartFrame";
import { C, axis, note, useChart } from "@/components/case-study/chartKit";
import { curves, runs } from "@/data/crop-pests";

const shown = runs.filter((r) => r.key !== "big");
const last = (k: (typeof shown)[number]["key"]) => curves[k].ap50[curves[k].ap50.length - 1];

export default function SpeedAccuracy() {
  const { canvasRef } = useChart(() => ({
    type: "scatter",
    data: {
      datasets: shown.map((r) => ({
        label: r.name,
        data: [{ x: r.batchTime * 1000, y: last(r.key) }],
        backgroundColor: r.color,
        borderColor: "#ffffff",
        borderWidth: 2,
        pointRadius: 11,
        pointHoverRadius: 14,
      })),
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: axis({ min: 40, max: 220, reverse: true, title: { display: true, text: "Inference time per batch of 16 (ms) · faster →", color: C.muted } }),
        y: axis({ min: 0.35, max: 0.7, title: { display: true, text: "mAP@50 after 10 epochs", color: C.muted } }),
      },
      plugins: {
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${ctx.dataset.label}: ${Number(ctx.parsed.y).toFixed(3)} mAP@50, ${Math.round(Number(ctx.parsed.x))} ms`,
          },
        },
        annotation: {
          annotations: {
            best: {
              type: "box",
              xMin: 40,
              xMax: 110,
              yMin: 0.55,
              yMax: 0.7,
              backgroundColor: C.roySoft,
              borderWidth: 0,
              label: { ...note({ backgroundColor: "rgba(0,0,0,0)", color: C.roy }), display: true, content: "Faster and better", position: { x: "end", y: "start" } },
            },
            ...Object.fromEntries(
              shown.map((r) => [
                r.key,
                {
                  type: "label",
                  xValue: r.batchTime * 1000,
                  yValue: last(r.key),
                  yAdjust: -24,
                  content: r.short,
                  ...note({ backgroundColor: "rgba(0,0,0,0)", color: C.ink }),
                },
              ]),
            ),
          },
        },
      },
    },
  }));

  return (
    <ChartFrame
      fig="Figure 4"
      title="The lighter backbone was not a compromise"
      dek="On the same grayscale input, MobileNetV3 ran inference 2.5 times faster than ResNet-50 and scored 18 points higher on mAP@50. It even beat the colour ResNet."
      height={380}
      source="Source: final-epoch validation mAP@50 and mean model time per evaluation batch, both from the notebook's training logs (one Colab GPU)."
      table={{
        head: ["Run", "Backbone", "ms per batch", "Time per epoch", "mAP@50"],
        rows: shown.map((r) => [r.name, r.backbone, Math.round(r.batchTime * 1000), r.epochTime, last(r.key).toFixed(3)]),
      }}
    >
      <canvas ref={canvasRef} role="img" aria-label="Scatter plot of inference time against accuracy for four runs" />
    </ChartFrame>
  );
}
