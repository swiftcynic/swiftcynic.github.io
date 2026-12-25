"use client";

import ChartFrame, { Key } from "./ChartFrame";
import { C, axis, note, useChart } from "./chartKit";
import { turnover, turnoverYears as YEARS } from "@/data/piece-rates";

const avg = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
export const turnoverAvg = { lincoln: avg(turnover.lincoln), manufacturing: avg(turnover.manufacturing), electrical: avg(turnover.electrical) };

export default function TurnoverGap() {
  const { canvasRef } = useChart(() => ({
    type: "line",
    data: {
      labels: YEARS.map(String),
      datasets: [
        {
          label: "All manufacturing",
          data: turnover.manufacturing,
          borderColor: C.muted,
          borderWidth: 2,
          pointRadius: 3,
          pointBackgroundColor: C.muted,
          pointBorderColor: "#fff",
          pointBorderWidth: 1.5,
          pointHoverRadius: 6,
        },
        {
          label: "Electrical machinery",
          data: turnover.electrical,
          borderColor: C.pale,
          borderWidth: 2,
          pointRadius: 3,
          pointBackgroundColor: C.pale,
          pointBorderColor: "#fff",
          pointBorderWidth: 1.5,
          pointHoverRadius: 6,
        },
        {
          label: "Lincoln Electric",
          data: turnover.lincoln,
          borderColor: C.lincoln,
          backgroundColor: "rgba(1,107,193,0.14)",
          borderWidth: 2.5,
          pointRadius: 4,
          pointBackgroundColor: C.lincoln,
          pointBorderColor: "#fff",
          pointBorderWidth: 2,
          pointHoverRadius: 7,
          fill: "origin",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1200, easing: "easeOutQuart" },
      interaction: { mode: "index", intersect: false },
      scales: {
        x: axis({ grid: { display: false }, ticks: { ...axis().ticks, maxRotation: 0 } }),
        y: axis({ min: 0, max: 5, ticks: { ...axis().ticks, stepSize: 1, callback: (v: unknown) => `${v}%` } }),
      },
      plugins: {
        tooltip: {
          itemSort: (a, b) => b.datasetIndex - a.datasetIndex,
          callbacks: { label: (it) => ` ${it.dataset.label}: ${Number(it.raw).toFixed(2)}% a month` },
        },
        annotation: {
          annotations: {
            gap: {
              type: "label",
              xValue: "1964",
              yValue: 1.9,
              content: ["Roughly 1 in 9:", "Lincoln's turnover vs industry"],
              ...note({ backgroundColor: "transparent", color: C.ink }),
            },
          },
        },
      },
    },
  }));

  return (
    <ChartFrame
      fig="FIG. 07 · WHO STAYS"
      title="People rarely left Lincoln, while the rest of industry lost about nine times as many workers"
      dek={
        <>
          Monthly labour turnover. Low turnover doesn&apos;t prove the job guarantee worked, but it does show a stable relationship, the kind in
          which workers can expect to share tomorrow&apos;s gains from today&apos;s effort.
        </>
      }
      legend={
        <>
          <Key color={C.lincoln} kind="dot" label="Lincoln Electric" />
          <Key color={C.muted} kind="dot" label="All manufacturing" />
          <Key color={C.pale} kind="dot" label="Electrical machinery" />
        </>
      }
      readout={
        <div className="cs-readout">
          <div>
            <span className="label-mono">Lincoln, avg per month</span>
            <strong className="is-lincoln">{turnoverAvg.lincoln.toFixed(2)}%</strong>
          </div>
          <div>
            <span className="label-mono">All manufacturing</span>
            <strong>{turnoverAvg.manufacturing.toFixed(2)}%</strong>
          </div>
          <div>
            <span className="label-mono">Electrical machinery</span>
            <strong>{turnoverAvg.electrical.toFixed(2)}%</strong>
          </div>
        </div>
      }
      height={340}
      source={<>Source: Fast &amp; Berg (1975), Exhibit 5A, 1958–1970. Digitised from the printed bar chart; approximate.</>}
      table={{
        head: ["Year", "Lincoln %", "All manufacturing %", "Electrical machinery %"],
        rows: YEARS.map((y, k) => [y, turnover.lincoln[k], turnover.manufacturing[k], turnover.electrical[k]]),
      }}
    >
      <canvas ref={canvasRef} role="img" aria-label="Line chart of monthly labour turnover for Lincoln and industry, 1958 to 1970" />
    </ChartFrame>
  );
}
