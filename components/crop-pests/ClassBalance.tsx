"use client";

import { useState } from "react";
import ChartFrame, { Seg } from "@/components/case-study/ChartFrame";
import { C, axis, bareAxis, useChart } from "@/components/case-study/chartKit";
import { classCounts } from "@/data/crop-pests";

type View = "boxes" | "images" | "ratio";

const values = (v: View) =>
  classCounts.map(([, b, i]) => (v === "boxes" ? b : v === "images" ? i : Math.round((b / i) * 100) / 100));

export default function ClassBalance() {
  const [view, setView] = useState<View>("ratio");
  const highlight = (v: View) => {
    const vals = values(v);
    const max = Math.max(...vals);
    return vals.map((x) => (x === max || (v === "ratio" && x >= 1.9) ? C.roy : C.ink));
  };

  const { chartRef, canvasRef } = useChart(() => ({
    type: "bar",
    data: {
      labels: classCounts.map(([c]) => c),
      datasets: [{ data: values(view), backgroundColor: highlight(view), borderRadius: 0, barPercentage: 0.72, categoryPercentage: 0.9 }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: bareAxis({ ticks: { autoSkip: false, maxRotation: 45, minRotation: 0, font: { size: 11 } } }),
        y: axis({ beginAtZero: true }),
      },
      plugins: {
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const [, b, i] = classCounts[ctx.dataIndex];
              return ` ${b} boxes in ${i} images (${(b / i).toFixed(2)} per image)`;
            },
          },
        },
      },
    },
  }));

  const change = (v: View) => {
    setView(v);
    const ch = chartRef.current;
    if (!ch) return;
    ch.data.datasets[0].data = values(v);
    ch.data.datasets[0].backgroundColor = highlight(v);
    ch.update();
  };

  return (
    <ChartFrame
      fig="Figure 1"
      title="Every class has a similar number of photos, but some have far more bugs per photo"
      dek="Every class has roughly 400–550 training photos. But ants and caterpillars come in crowds, so they get twice as many boxes per image as moths."
      controls={
        <Seg
          label="Measure"
          value={view}
          onChange={change}
          options={[
            { v: "ratio", label: "Boxes per image" },
            { v: "boxes", label: "Boxes" },
            { v: "images", label: "Images" },
          ]}
        />
      }
      height={360}
      source="Source: AgroPest-12 training split, 50% subset (5,749 images, 7,551 boxes). Counts read from the notebook's class chart."
      table={{ head: ["Class", "Boxes", "Images", "Boxes per image"], rows: classCounts.map(([c, b, i]) => [c, b, i, (b / i).toFixed(2)]) }}
    >
      <canvas ref={canvasRef} role="img" aria-label="Bar chart of boxes per image for each of the 12 pest classes" />
    </ChartFrame>
  );
}
