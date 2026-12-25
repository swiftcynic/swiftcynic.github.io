"use client";

import { useState } from "react";
import ChartFrame, { Seg } from "@/components/case-study/ChartFrame";
import { axis, useChart } from "@/components/case-study/chartKit";
import { episodeLength, finals, reward, runs, steps, type RunKey } from "@/data/flight-school";

type Metric = "reward" | "length";
const DATA: Record<Metric, Record<RunKey, number[]>> = { reward, length: episodeLength };
const k = (n: number) => `${n / 1000}k`;
const xy = (vals: number[]) => vals.map((y, i) => ({ x: steps[i], y }));
export const stepAxis = () =>
  axis({
    type: "linear",
    min: 0,
    max: 500_000,
    title: { display: true, text: "Training steps", color: "#5a6f77" },
    ticks: { stepSize: 50_000, autoSkip: true, callback: (v: number | string) => (Number(v) === 0 ? "0" : `${Number(v) / 1000}k`) },
  });

const yFor = (m: Metric) =>
  m === "reward"
    ? { min: -1.1, max: 0, ticks: { stepSize: 0.1, callback: (v: number | string) => (Math.round(Number(v) * 10) % 2 === 0 ? Number(v).toFixed(1) : "") } }
    : { min: 0, max: 100, ticks: { stepSize: 20 } };

export default function TrainingCurves() {
  const [metric, setMetric] = useState<Metric>("reward");
  const [on, setOn] = useState<Record<RunKey, boolean>>({ linear: true, log: true, vanilla: true });

  const { chartRef, canvasRef } = useChart(() => ({
    type: "line",
    data: {
      datasets: runs.map((r) => ({
        label: r.short,
        data: xy(DATA[metric][r.key]),
        borderColor: r.color,
        backgroundColor: r.color,
        borderWidth: r.key === "linear" ? 3 : 2,
        pointRadius: 0,
        pointHoverRadius: 6,
        tension: 0.3,
      })),
    },
    options: {
      responsive: true,
      parsing: false,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      scales: {
        x: stepAxis(),
        y: axis(yFor(metric)),
      },
      plugins: {
        tooltip: {
          callbacks: {
            title: (items) => `Step ${k(Number(items[0].parsed.x))}`,
            label: (ctx) => ` ${ctx.dataset.label}: ${Number(ctx.parsed.y).toFixed(metric === "reward" ? 3 : 1)}`,
          },
        },
      },
    },
  }));

  const change = (m: Metric) => {
    setMetric(m);
    const ch = chartRef.current;
    if (!ch) return;
    runs.forEach((r, i) => (ch.data.datasets[i].data = xy(DATA[m][r.key])));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const y = (ch.options.scales as any).y;
    Object.assign(y, yFor(m));
    y.ticks = { ...y.ticks, ...yFor(m).ticks };
    ch.update();
  };
  const toggle = (key: RunKey) => {
    const next = { ...on, [key]: !on[key] };
    setOn(next);
    const ch = chartRef.current;
    if (!ch) return;
    runs.forEach((r, i) => ch.setDatasetVisibility(i, next[r.key]));
    ch.update();
  };

  return (
    <ChartFrame
      fig="Figure 8"
      title="Same algorithm, same 500,000 steps, very different pilots"
      dek="Three planes trained for the same budget. Switch between the average reward and how long each flight lasted before it ended. Tap a run to hide it."
      controls={
        <Seg
          label="Metric"
          value={metric}
          onChange={change}
          options={[
            { v: "reward", label: "Average reward" },
            { v: "length", label: "Episode length" },
          ]}
        />
      }
      legend={
        <div className="pd-toggles">
          {runs.map((r) => (
            <button key={r.key} type="button" className="pd-toggle" aria-pressed={on[r.key]} onClick={() => toggle(r.key)}>
              <i style={{ background: r.color }} />
              {r.short}
            </button>
          ))}
        </div>
      }
      readout={
        <div className="cs-readout fs-final">
          {runs.map((r) => (
            <div key={r.key}>
              <span className="label-mono">
                <i className="fs-final-dot" style={{ background: r.color }} />
                {r.short} at 500k
              </span>
              <strong>{metric === "reward" ? finals[r.key].reward.toFixed(2) : finals[r.key].length.toFixed(0)}</strong>
            </div>
          ))}
        </div>
      }
      height={420}
      source={
        <>
          Source: TensorBoard logs in the report, Fig. 6.1 (Environment / Cumulative Reward) and Fig. 6.2 (Episode Length), smoothed. Curves were
          traced from the screenshots every 10,000 steps and are accurate to about ±0.01 reward. End values are TensorBoard&apos;s printed numbers.
        </>
      }
      table={{
        head: ["Step", ...runs.map((r) => `${r.short} ${metric === "reward" ? "reward" : "length"}`)],
        rows: steps.filter((_, i) => i % 5 === 4).map((s) => {
          const i = steps.indexOf(s);
          return [k(s), ...runs.map((r) => DATA[metric][r.key][i].toFixed(metric === "reward" ? 3 : 1))];
        }),
      }}
    >
      <canvas ref={canvasRef} role="img" aria-label="Line chart comparing three training runs over 500,000 steps" />
    </ChartFrame>
  );
}
