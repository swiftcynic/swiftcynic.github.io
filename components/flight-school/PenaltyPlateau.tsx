"use client";

import ChartFrame from "@/components/case-study/ChartFrame";
import { C, axis, note, useChart } from "@/components/case-study/chartKit";
import { reward, steps } from "@/data/flight-school";
import { stepAxis } from "./TrainingCurves";

const k = (n: number) => `${n / 1000}k`;

export default function PenaltyPlateau() {
  const { canvasRef } = useChart(() => ({
    type: "line",
    data: {
      datasets: [
        {
          label: "Vanilla PPO",
          data: reward.vanilla.map((y, i) => ({ x: steps[i], y })),
          borderColor: C.ink,
          backgroundColor: C.ink,
          borderWidth: 2.5,
          pointRadius: 0,
          pointHoverRadius: 6,
          tension: 0.3,
        },
      ],
    },
    options: {
      responsive: true,
      parsing: false,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      scales: {
        x: stepAxis(),
        y: axis({ min: -1.05, max: -0.75, ticks: { stepSize: 0.05, callback: (v: number | string) => Number(v).toFixed(2) } }),
      },
      plugins: {
        tooltip: { callbacks: { title: (it) => `Step ${k(Number(it[0].parsed.x))}`, label: (c) => ` Average reward: ${Number(c.parsed.y).toFixed(3)}` } },
        annotation: {
          annotations: {
            plateau: { type: "box", xMin: 0, xMax: 390_000, backgroundColor: "rgba(235,22,0,0.06)", borderWidth: 0 },
            plateauLabel: {
              type: "label",
              xValue: 195_000,
              yValue: -0.8,
              content: ["≈ 390,000 steps of learning", "what not to fly into"],
              ...note({ color: C.roy }),
            },
            floor: {
              type: "line",
              yMin: -1,
              yMax: -1,
              borderColor: C.subtle,
              borderWidth: 1,
              borderDash: [4, 4],
              label: { ...note({}, true), display: true, content: "−1: where every run starts", position: "end" },
            },
          },
        },
      },
    },
  }));

  return (
    <ChartFrame
      fig="Figure 2"
      title="Vanilla PPO spends most of its budget learning not to crash"
      dek="Average reward per episode for the plane trained with plain PPO and the full penalty system from the first step."
      height={340}
      source="Source: report Fig. 6.1, non-academic run (traced from TensorBoard, smoothed). Fig. 2.1 in the report shows the same plateau in an earlier run."
      table={{ head: ["Step", "Average reward"], rows: steps.filter((_, i) => i % 5 === 4).map((s) => [k(s), reward.vanilla[steps.indexOf(s)].toFixed(3)]) }}
    >
      <canvas ref={canvasRef} role="img" aria-label="Line chart: vanilla PPO reward stays near minus one until about 390,000 steps, then rises to minus 0.82" />
    </ChartFrame>
  );
}
