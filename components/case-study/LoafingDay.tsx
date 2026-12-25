"use client";

import ChartFrame, { Key } from "./ChartFrame";
import { C, axis, bareAxis, useChart } from "./chartKit";
import { loafing, loafingTotal } from "@/data/piece-rates";

export default function LoafingDay() {
  const { canvasRef } = useChart(() => ({
    type: "bar",
    data: {
      labels: loafing.map((m) => m.month),
      datasets: [
        {
          label: "Working",
          data: loafing.map((m) => +(8 - m.perDay).toFixed(2)),
          backgroundColor: C.pale,
          hoverBackgroundColor: C.subtle,
          borderRadius: { topLeft: 4, bottomLeft: 4 },
          borderSkipped: false,
          barPercentage: 0.62,
        },
        {
          label: "Loafing to stay under quota",
          data: loafing.map((m) => m.perDay),
          backgroundColor: C.roy,
          hoverBackgroundColor: "#c41200",
          borderRadius: { topRight: 4, bottomRight: 4 },
          borderSkipped: false,
          barPercentage: 0.62,
        },
      ],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1100, easing: "easeOutCubic", delay: (ctx) => (ctx.type === "data" ? ctx.dataIndex * 120 + ctx.datasetIndex * 500 : 0) },
      interaction: { mode: "y", intersect: false },
      scales: {
        x: axis({
          stacked: true,
          min: 0,
          max: 8,
          ticks: { ...axis().ticks, stepSize: 1, callback: (v: unknown) => `${v}h` },
          title: { display: true, text: "An 8-hour quota day", color: C.muted },
        }),
        y: bareAxis({ stacked: true, ticks: { ...bareAxis().ticks, color: C.ink } }),
      },
      plugins: {
        tooltip: {
          callbacks: {
            title: (items) => `${items[0].label} 1945`,
            label: (it) => ` ${it.dataset.label}: ${Number(it.raw).toFixed(2)} h`,
            afterBody: (items) => {
              const m = loafing[items[0].dataIndex];
              return `${m.loafed} of ${m.quotaHours} quota hours loafed (${m.pct}%)`;
            },
          },
        },
      },
    },
  }));

  return (
    <ChartFrame
      fig="FIG. 04 · A DAY AT THE DRILL"
      title="The better Roy got, the more of each day he spent doing nothing"
      dek={
        <>
          On jobs where he could beat the quota, skill didn&apos;t raise output. It raised idle time: from under an hour a day in March to over two
          hours by August. On June 27 he worked just three and a half productive hours out of eight.
        </>
      }
      legend={
        <>
          <Key color={C.pale} label="Working" />
          <Key color={C.roy} label="Loafing to stay under quota" />
        </>
      }
      readout={
        <div className="cs-readout">
          <div>
            <span className="label-mono">Quota hours loafed</span>
            <strong className="is-roy">{loafingTotal.pct}%</strong>
          </div>
          <div>
            <span className="label-mono">Per quota day</span>
            <strong>{loafingTotal.perDay} h</strong>
          </div>
          <div>
            <span className="label-mono">March → August</span>
            <strong>0.88 h → 2.06 h</strong>
          </div>
        </div>
      }
      height={340}
      source={<>Source: Roy (1952), Table 4. Quota hours loafed, March–August 1945, as hours per 8-hour quota day.</>}
      table={{
        head: ["Month", "Quota hours", "Hours loafed", "% loafed", "Loafed per day"],
        rows: [...loafing.map((m) => [m.month, m.quotaHours, m.loafed, m.pct, m.perDay]), ["Total", loafingTotal.quotaHours, loafingTotal.loafed, loafingTotal.pct, loafingTotal.perDay]],
      }}
    >
      <canvas ref={canvasRef} role="img" aria-label="Stacked bars of working and loafing hours per quota day by month" />
    </ChartFrame>
  );
}
