"use client";

import { useState } from "react";
import ChartFrame, { Key, Seg } from "@/components/case-study/ChartFrame";
import SqlCode from "./SqlCode";
import { C, axis, useChart } from "@/components/case-study/chartKit";
import { monthLabel, months, revenue, runningTotal } from "@/data/sql-windows";

type Part = "none" | "year";
const labels = months.map(monthLabel);

const sqlFor = (p: Part) => `SELECT month, revenue,
       SUM(revenue) OVER (
         ${p === "year" ? "⟦PARTITION BY EXTRACT(YEAR FROM month)⟧\n         " : ""}ORDER BY month
       ) AS running_total
FROM monthly_revenue;`;

export default function RunningTotal() {
  const [part, setPart] = useState<Part>("year");
  const totals = runningTotal(part === "year");

  const { chartRef, canvasRef } = useChart(() => ({
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          type: "line",
          label: "Running total",
          data: runningTotal(true),
          yAxisID: "y",
          borderColor: C.roy,
          backgroundColor: C.roy,
          borderWidth: 3,
          pointRadius: 0,
          pointHoverRadius: 5,
          tension: 0,
          spanGaps: false,
          segment: {
            borderColor: (ctx) => (ctx.p1DataIndex === 12 && part === "year" ? "rgba(0,0,0,0)" : C.roy),
          },
          order: 1,
        },
        {
          type: "bar",
          label: "Month",
          data: revenue,
          yAxisID: "y",
          backgroundColor: C.pale,
          barPercentage: 0.8,
          categoryPercentage: 0.9,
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
        y: axis({ min: 0, max: 800, title: { display: true, text: "Revenue ($k)", color: C.muted } }),
      },
      plugins: {
        tooltip: { callbacks: { label: (ctx) => ` ${ctx.dataset.label}: $${Number(ctx.parsed.y).toFixed(1)}k` } },
      },
    },
  }));

  const change = (p: Part) => {
    setPart(p);
    const ch = chartRef.current;
    if (!ch) return;
    const ds = ch.data.datasets[0] as { data: number[]; segment: { borderColor: (ctx: { p1DataIndex: number }) => string } };
    ds.data = runningTotal(p === "year");
    ds.segment.borderColor = (ctx) => (ctx.p1DataIndex === 12 && p === "year" ? "rgba(0,0,0,0)" : C.roy);
    (ch.options.scales as { y: { max: number } }).y.max = p === "year" ? 800 : 1400;
    ch.update();
  };

  const y24 = runningTotal(true)[11];
  const ytd25 = totals[23];
  return (
    <ChartFrame
      fig="Figure 5"
      title="Adding PARTITION BY year turns one long running total into a year-to-date figure that starts again every January"
      dek="The grey bars are each month's revenue and the red line adds them up as it goes. With no partition the total never resets. Partition by year and the window restarts on the first row of each year."
      controls={
        <Seg
          label="Partition"
          value={part}
          onChange={change}
          options={[
            { v: "year", label: "PARTITION BY year" },
            { v: "none", label: "No partition" },
          ]}
        />
      }
      legend={
        <>
          <Key color={C.roy} label="Running total" kind="line" />
          <Key color={C.pale} label="Monthly revenue" />
        </>
      }
      readout={
        <>
          <div className="cs-readout">
            <div>
              <span className="label-mono">Total at Dec 24</span>
              <strong>${y24.toFixed(1)}k</strong>
            </div>
            <div>
              <span className="label-mono">Total at Dec 25</span>
              <strong>${ytd25.toFixed(1)}k</strong>
            </div>
            <p className="cs-readout-note">
              {part === "year"
                ? "Each December shows that year's revenue on its own, which is what a year-to-date report needs."
                : "December 2025 now shows the total since the very first month, two years of revenue in one number."}
            </p>
          </div>
          <SqlCode code={sqlFor(part)} label="Running total query" compact />
        </>
      }
      height={380}
      source="Data: the same made-up monthly revenue as Figure 4. Because the ORDER BY sits inside OVER, SQL adds up from the first row of the partition to the current one."
      table={{
        head: ["Month", "Revenue ($k)", "Running total ($k)"],
        rows: months.map((m, i) => [monthLabel(m), revenue[i].toFixed(1), totals[i].toFixed(1)]),
      }}
    >
      <canvas ref={canvasRef} role="img" aria-label="Monthly revenue bars with a running total line that either resets each year or keeps climbing" />
    </ChartFrame>
  );
}
