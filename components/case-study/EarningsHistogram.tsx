"use client";

import { useEffect, useRef, useState } from "react";
import ChartFrame, { Key, Seg } from "./ChartFrame";
import { C, axis, bareAxis, note, useChart } from "./chartKit";
import { binFloor, earningsBins, earningsDist, type PeriodKey } from "@/data/piece-rates";

const zoneColor = (floor: number) => (floor >= 125 && floor < 135 ? C.roy : floor < 85 ? C.muted : C.subtle);

export default function EarningsHistogram() {
  const [period, setPeriod] = useState<PeriodKey>("all");
  const d = earningsDist[period];
  const periodRef = useRef(period);
  periodRef.current = period;

  const { canvasRef, chartRef } = useChart(() => ({
    type: "bar",
    data: {
      labels: earningsBins.map((b) => `${b}¢`),
      datasets: [
        {
          label: "Share of piecework hours",
          data: [...earningsDist[period].pct],
          backgroundColor: binFloor.map(zoneColor),
          hoverBackgroundColor: binFloor.map((f) => (f >= 125 && f < 135 ? "#c41200" : C.ink)),
          borderRadius: { topLeft: 4, topRight: 4 },
          borderSkipped: "bottom",
          categoryPercentage: 0.92,
          barPercentage: 0.94,
          minBarLength: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 900, easing: "easeOutQuart" },
      interaction: { mode: "index", intersect: false },
      layout: { padding: { top: 28 } },
      scales: {
        x: bareAxis({ ticks: { ...bareAxis().ticks, maxRotation: 0, autoSkip: true, autoSkipPadding: 6 }, title: { display: true, text: "Hourly earnings at piece rates (cents)", color: C.muted } }),
        y: axis({ min: 0, max: 60, ticks: { ...axis().ticks, stepSize: 10, callback: (v: unknown) => `${v}%` } }),
      },
      plugins: {
        tooltip: {
          callbacks: {
            title: (items) => `${items[0].label} per hour`,
            label: (it) => {
              const cur = earningsDist[periodRef.current];
              const hrs = cur.hours[it.dataIndex];
              return ` ${it.formattedValue}% of hours · ${hrs.toFixed(1)} h`;
            },
            afterLabel: (it) => {
              const f = binFloor[it.dataIndex];
              if (f >= 135 && f < 165) return "Nobody admitted to earning here.";
              if (f >= 125 && f < 135) return "The quota band: $1.25 was the ceiling.";
              if (f < 85) return "Below the base rate: paid 85¢ regardless.";
              return "";
            },
          },
        },
        annotation: {
          annotations: {
            base: {
              type: "line",
              xMin: 7.5,
              xMax: 7.5,
              borderColor: C.ink,
              borderWidth: 1.5,
              label: note({ content: "← 85¢ guaranteed base", position: "end", xAdjust: 72, yAdjust: 4 }),
            },
            gap: {
              type: "box",
              xMin: 12.55,
              xMax: 15.45,
              yMin: 0,
              yMax: 60,
              backgroundColor: "rgba(235,22,0,0.05)",
              borderWidth: 0,
              label: {
                ...note({ backgroundColor: "transparent", color: C.roy }),
                content: ["The missing hump", "0 hours from", "$1.35 to $1.64"],
                position: { x: "center", y: "start" },
                yAdjust: 8,
                textAlign: "center",
              },
            },
            loaf: {
              type: "label",
              xValue: 3.4,
              yValue: 33,
              content: ["Goldbricking:", "why sweat for", "pay you'd get anyway?"],
              ...note({ backgroundColor: "transparent", color: C.muted }),
              textAlign: "center",
            },
          },
        },
      },
    },
  }));

  useEffect(() => {
    const ch = chartRef.current;
    if (!ch) return;
    ch.data.datasets[0].data = [...earningsDist[period].pct];
    ch.update();
  }, [period, chartRef]);

  const quotaShare = d.pct[12];

  return (
    <ChartFrame
      fig="FIG. 01 · ROY'S MACHINE SHOP"
      title="Roy's piecework hours fell into two humps with a cliff in between"
      dek={
        <>
          A fair piece rate should spread hours into one bell curve. Instead Roy's hours split in two: a pile below the base rate, and a spike
          at exactly the group's $1.25 ceiling. Toggle the periods to watch the spike grow as he learned the job.
        </>
      }
      controls={
        <Seg
          label="Diary period"
          value={period}
          onChange={setPeriod}
          options={[
            { v: "all", label: "All 10 months" },
            { v: "p1", label: "Learning (Nov–Feb)" },
            { v: "p2", label: "Skilled (Mar–Aug)" },
          ]}
        />
      }
      legend={
        <>
          <Key color={C.muted} label="Below base rate" />
          <Key color={C.subtle} label="Above base" />
          <Key color={C.roy} label="Quota band $1.25–1.34" />
        </>
      }
      readout={
        <div className="cs-readout">
          <div>
            <span className="label-mono">Hours below 85¢</span>
            <strong>{d.belowBasePct}%</strong>
          </div>
          <div>
            <span className="label-mono">Hours in quota band</span>
            <strong className="is-roy">{quotaShare}%</strong>
          </div>
          <div>
            <span className="label-mono">Hours above $1.35</span>
            <strong>{d.pct[16]}%</strong>
          </div>
          <span className="cs-readout-note label-mono">{d.note}</span>
        </div>
      }
      source={
        <>
          Source: Roy (1952), Tables 1 and 2. Shares of production-piecework hours by 10-cent earnings band. Hours with unknown earnings (
          {d.unknownPct}%, all below base rate) are counted in &quot;below 85¢&quot; but not drawn.
        </>
      }
      table={{
        head: ["Cents per hour", "All months %", "Nov–Feb %", "Mar–Aug %"],
        rows: earningsBins.map((b, i) => [b, earningsDist.all.pct[i], earningsDist.p1.pct[i], earningsDist.p2.pct[i]]),
      }}
    >
      <canvas ref={canvasRef} role="img" aria-label="Histogram of Roy's piecework hours by hourly earnings band" />
    </ChartFrame>
  );
}
