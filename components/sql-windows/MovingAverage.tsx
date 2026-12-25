"use client";

import { useState } from "react";
import ChartFrame, { Key } from "@/components/case-study/ChartFrame";
import SqlCode from "./SqlCode";
import { C, axis, note, useChart } from "@/components/case-study/chartKit";
import { dailyOrders, days, movingAvg, shortDate } from "@/data/sql-windows";

const labels = days.map(shortDate);
const START = 7;

// Standard deviation of the day-to-day change: a plain measure of how jumpy a line is.
const jumpiness = (xs: number[]) => {
  const d = xs.slice(1).map((v, i) => v - xs[i]);
  const m = d.reduce((a, b) => a + b, 0) / d.length;
  return Math.sqrt(d.reduce((a, b) => a + (b - m) ** 2, 0) / d.length);
};
const rawJump = jumpiness(dailyOrders);

export default function MovingAverage() {
  const [n, setN] = useState(START);
  const avg = movingAvg(n);
  const calmer = Math.round((1 - jumpiness(avg) / rawJump) * 100);

  const { chartRef, canvasRef } = useChart(() => ({
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          type: "line",
          label: "Moving average",
          data: movingAvg(START),
          borderColor: C.roy,
          backgroundColor: C.roy,
          borderWidth: 3,
          pointRadius: 0,
          pointHoverRadius: 5,
          tension: 0.2,
          order: 1,
        },
        {
          type: "bar",
          label: "Orders",
          data: dailyOrders,
          backgroundColor: C.pale,
          barPercentage: 0.85,
          categoryPercentage: 1,
          order: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      scales: {
        x: axis({ grid: { display: false }, ticks: { maxTicksLimit: 12 } }),
        y: axis({ min: 0, max: 300, title: { display: true, text: "Orders per day", color: C.muted } }),
      },
      plugins: {
        tooltip: { callbacks: { label: (ctx) => ` ${ctx.dataset.label}: ${Number(ctx.parsed.y).toFixed(ctx.dataset.label === "Orders" ? 0 : 1)}` } },
        annotation: {
          annotations: {
            warm: {
              type: "box",
              xMin: -0.5,
              xMax: START - 1.5,
              backgroundColor: "rgba(27, 49, 57, 0.06)",
              borderWidth: 0,
              label: { ...note({ backgroundColor: "rgba(0,0,0,0)" }), display: true, content: ["Fewer than", `${START} days so far`], position: { x: "start", y: "start" } },
            },
            sale: {
              type: "label",
              xValue: 54,
              yValue: 292,
              content: ["Four-day sale"],
              ...note(),
            },
          },
        },
      },
    },
  }));

  const change = (k: number) => {
    setN(k);
    const ch = chartRef.current;
    if (!ch) return;
    ch.data.datasets[0].data = movingAvg(k);
    const warm = (ch.options.plugins as { annotation: { annotations: Record<string, { display: boolean; xMax: number; label: { content: string[] } }> } })
      .annotation.annotations.warm;
    warm.display = k > 1;
    warm.xMax = k - 1.5;
    warm.label.content = ["Fewer than", `${k} days so far`];
    ch.update();
  };

  const sql = `SELECT order_day, orders,
       AVG(orders) OVER (
         ORDER BY order_day
         ROWS BETWEEN ⟦${n - 1}⟧ PRECEDING AND CURRENT ROW
       ) AS avg_${n}_day
FROM daily_orders;`;

  return (
    <ChartFrame
      fig="Figure 7"
      title="A seven-day window irons out the weekend bumps without hiding the sale"
      dek="Drag the slider to change how many days go into each average. A window of one is the raw data. Around seven, the weekly rhythm cancels out. Much wider, and even the four-day sale starts to fade into the trend."
      controls={
        <div className="cs-slider sw-slider">
          <label htmlFor="sw-window">
            Window size <strong>{n === 1 ? "1 day (no smoothing)" : `${n} days`}</strong>
          </label>
          <input id="sw-window" type="range" min={1} max={28} step={1} value={n} onChange={(e) => change(Number(e.target.value))} />
        </div>
      }
      legend={
        <>
          <Key color={C.roy} label={`${n}-day average`} kind="line" />
          <Key color={C.pale} label="Daily orders" />
        </>
      }
      readout={
        <>
          <div className="cs-readout">
            <div>
              <span className="label-mono">Calmer than the raw data</span>
              <strong>{calmer}%</strong>
            </div>
            <div>
              <span className="label-mono">Sale-week peak</span>
              <strong>{Math.max(...avg.slice(50, 62)).toFixed(0)}</strong>
            </div>
            <p className="cs-readout-note">
              {n === 1
                ? "With a window of one row, AVG just returns each day's own number."
                : n === 7
                  ? "Seven days always covers exactly one Saturday and one Sunday, so the weekend bump drops out and you can see the slow upward trend."
                  : n < 7
                    ? "Short windows still catch more or fewer weekend days depending on where they fall, so the line wobbles every week."
                    : "Wider windows are smoother still, but they react slowly. The sale gets spread across weeks and the line lags behind real changes."}
            </p>
          </div>
          <SqlCode code={sql} label="Moving average query" compact />
        </>
      }
      height={380}
      source="Data: twelve made-up weeks of daily orders with busier weekends and a four-day sale in late October. 'Calmer' compares the spread of day-to-day changes in the average with that of the raw numbers."
      table={{
        head: ["Day", "Orders", `${n}-day average`],
        rows: days.map((d, i) => [shortDate(d), dailyOrders[i], avg[i].toFixed(1)]),
      }}
    >
      <canvas ref={canvasRef} role="img" aria-label="Daily orders as bars with a moving average line whose window size you can change" />
    </ChartFrame>
  );
}
