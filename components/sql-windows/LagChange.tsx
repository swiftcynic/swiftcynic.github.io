"use client";

import { useState } from "react";
import ChartFrame, { Key, Seg } from "@/components/case-study/ChartFrame";
import SqlCode from "./SqlCode";
import { C, axis, note, useChart } from "@/components/case-study/chartKit";
import { lagged, monthLabel, months, pctChange, revenue } from "@/data/sql-windows";

type Off = "1" | "12";
const labels = months.map(monthLabel);
const colors = (vals: (number | null)[]) => vals.map((v) => (v !== null && v < 0 ? C.roy : C.lincoln));

const sqlFor = (n: Off) => `SELECT month, revenue,
       ⟦LAG(revenue, ${n})⟧ OVER (ORDER BY month) AS prev_revenue,
       ROUND(100.0 * (revenue - ⟦LAG(revenue, ${n})⟧ OVER (ORDER BY month))
             / ⟦LAG(revenue, ${n})⟧ OVER (ORDER BY month), 1) AS pct_change
FROM monthly_revenue;`;

export default function LagChange() {
  const [off, setOff] = useState<Off>("1");
  const n = Number(off);
  const pct = pctChange(n);
  const nulls = pct.filter((v) => v === null).length;
  const falls = pct.filter((v) => v !== null && v < 0).length;

  const { chartRef, canvasRef } = useChart(() => ({
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          type: "bar",
          label: "Change",
          data: pctChange(1),
          backgroundColor: colors(pctChange(1)),
          yAxisID: "pct",
          barPercentage: 0.8,
          categoryPercentage: 0.9,
          order: 2,
        },
        {
          type: "line",
          label: "Revenue",
          data: revenue,
          yAxisID: "rev",
          borderColor: C.subtle,
          backgroundColor: C.subtle,
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 4,
          tension: 0.25,
          order: 1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      scales: {
        x: axis({ grid: { display: false }, ticks: { maxTicksLimit: 12 } }),
        pct: axis({ position: "left", min: -30, max: 30, title: { display: true, text: "Change against the earlier month (%)", color: C.ink } }),
        rev: axis({ position: "right", min: 0, max: 100, grid: { display: false }, title: { display: true, text: "Revenue ($k)", color: C.muted } }),
      },
      plugins: {
        tooltip: {
          callbacks: {
            label: (ctx) => {
              if (ctx.dataset.label === "Revenue") return ` Revenue: $${Number(ctx.parsed.y).toFixed(1)}k`;
              return ctx.raw === null ? " Change: NULL, no earlier row" : ` Change: ${Number(ctx.parsed.y) > 0 ? "+" : ""}${Number(ctx.parsed.y).toFixed(1)}%`;
            },
          },
        },
        annotation: {
          annotations: {
            nulls: {
              type: "box",
              xMin: -0.5,
              xMax: 0.5,
              backgroundColor: "rgba(27, 49, 57, 0.06)",
              borderWidth: 0,
              label: { ...note({ backgroundColor: "rgba(0,0,0,0)" }, true), display: true, content: ["NULL"], position: { x: "center", y: "start" } },
            },
          },
        },
      },
    },
  }));

  const change = (o: Off) => {
    setOff(o);
    const ch = chartRef.current;
    if (!ch) return;
    const k = Number(o);
    const vals = pctChange(k);
    ch.data.datasets[0].data = vals;
    (ch.data.datasets[0] as { backgroundColor: unknown }).backgroundColor = colors(vals);
    const ann = (ch.options.plugins as { annotation: { annotations: Record<string, { xMax: number; label: { content: string[] } }> } }).annotation
      .annotations.nulls;
    ann.xMax = k - 0.5;
    ann.label.content = k === 1 ? ["NULL"] : ["NULL for all of 2024:", "there is no row 12 months back"];
    ch.update();
  };

  const prev = lagged(n);
  return (
    <ChartFrame
      fig="Figure 4"
      title="Comparing with last month makes January look like a disaster, but comparing with the same month last year shows steady growth"
      dek="Each bar is this month's revenue against the month LAG points to. Switch the offset from 1 to 12 and the same two years of sales tell a different story."
      controls={
        <Seg
          label="LAG offset"
          value={off}
          onChange={change}
          options={[
            { v: "1", label: "LAG 1, last month" },
            { v: "12", label: "LAG 12, same month last year" },
          ]}
        />
      }
      legend={
        <>
          <Key color={C.lincoln} label="Up" />
          <Key color={C.roy} label="Down" />
          <Key color={C.subtle} label="Revenue (right axis)" kind="line" />
        </>
      }
      readout={
        <>
          <div className="cs-readout">
            <div>
              <span className="label-mono">Months that fell</span>
              <strong>{falls}</strong>
            </div>
            <div>
              <span className="label-mono">Months with no comparison</span>
              <strong>{nulls}</strong>
            </div>
            <p className="cs-readout-note">
              {n === 1
                ? `${falls} of the 23 comparable months show a fall, and January 2025 looks like a 26% collapse. Most of that is just the season, because the holiday peak in December makes the following months look bad.`
                : "Not a single month fell against the same month a year earlier. The cost is that the whole of 2024 comes back as NULL, because LAG has nothing 12 rows back to look at."}
            </p>
          </div>
          <SqlCode code={sqlFor(off)} label="LAG query" compact />
        </>
      }
      height={380}
      source="Data: two years of made-up monthly revenue for an online shop. LAG returns NULL when the earlier row doesn't exist, and anything calculated from a NULL is also NULL."
      table={{
        head: ["Month", "Revenue ($k)", `LAG(revenue, ${n})`, "Change (%)"],
        rows: months.map((m, i) => [monthLabel(m), revenue[i].toFixed(1), prev[i] === null ? "NULL" : prev[i]!.toFixed(1), pct[i] === null ? "NULL" : pct[i]!.toFixed(1)]),
      }}
    >
      <canvas ref={canvasRef} role="img" aria-label="Bar chart of monthly percentage change in revenue, with revenue as a grey line" />
    </ChartFrame>
  );
}
