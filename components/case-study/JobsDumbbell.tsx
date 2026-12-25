"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ChartFrame, { Key, Seg } from "./ChartFrame";
import { C, axis, bareAxis, note, useChart } from "./chartKit";
import { jobs, jobsTotals, ROY_QUOTA, type Job } from "@/data/piece-rates";

type Sort = "max" | "loss" | "hours";
const sorters: Record<Sort, (a: Job, b: Job) => number> = {
  max: (a, b) => b.max - a.max,
  loss: (a, b) => b.loss - a.loss,
  hours: (a, b) => b.hours - a.hours,
};

export default function JobsDumbbell() {
  const [sort, setSort] = useState<Sort>("max");
  const sorted = useMemo(() => [...jobs].sort(sorters[sort]), [sort]);
  const ref = useRef(sorted);
  ref.current = sorted;

  const datasets = (list: Job[]) => [
    {
      type: "bar" as const,
      label: "Headroom",
      data: list.map((j) => [ROY_QUOTA, j.max]),
      backgroundColor: "rgba(1,107,193,0.28)",
      hoverBackgroundColor: "rgba(1,107,193,0.5)",
      barThickness: 4,
      borderRadius: 2,
      borderSkipped: false,
    },
    {
      type: "line" as const,
      label: "Turned in (quota)",
      data: list.map((j) => ({ x: ROY_QUOTA, y: j.op })),
      showLine: false,
      pointRadius: 5,
      pointHoverRadius: 7,
      pointBackgroundColor: C.roy,
      pointBorderColor: "#fff",
      pointBorderWidth: 2,
    },
    {
      type: "line" as const,
      label: "Tested maximum",
      data: list.map((j) => ({ x: j.max, y: j.op })),
      showLine: false,
      pointRadius: 6,
      pointHoverRadius: 8,
      pointBackgroundColor: C.lincoln,
      pointBorderColor: "#fff",
      pointBorderWidth: 2,
    },
  ];

  const { canvasRef, chartRef } = useChart(() => ({
    type: "bar",
    data: { labels: ref.current.map((j) => j.op), datasets: datasets(ref.current) as never },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 800 },
      interaction: { mode: "y", intersect: false },
      scales: {
        x: axis({
          min: 1,
          max: 2.7,
          ticks: { ...axis().ticks, stepSize: 0.25, callback: (v: unknown) => `$${Number(v).toFixed(2)}` },
          title: { display: true, text: "Hourly earnings ($)", color: C.muted },
        }),
        y: bareAxis({ ticks: { ...bareAxis().ticks, color: C.ink, autoSkip: false } }),
      },
      plugins: {
        tooltip: {
          filter: (it) => it.datasetIndex === 2,
          callbacks: {
            title: (items) => items[0].label,
            label: (it) => {
              const j = ref.current[it.dataIndex];
              return [
                ` Could earn $${j.max.toFixed(2)}/h, turned in $1.25`,
                ` ${j.hours} h worked · ${j.waste} h wasted (${Math.round((j.waste / j.hours) * 100)}%)`,
                ` Left on the table: $${j.loss.toFixed(2)}`,
              ];
            },
          },
        },
        annotation: {
          annotations: {
            quota: {
              type: "line",
              xMin: ROY_QUOTA,
              xMax: ROY_QUOTA,
              borderColor: C.roy,
              borderWidth: 1,
              label: note({ content: "$1.25 ceiling", position: "end", color: C.roy, xAdjust: -50, yAdjust: 2 }),
            },
          },
        },
      },
    },
  }));

  useEffect(() => {
    const ch = chartRef.current;
    if (!ch) return;
    ch.data.labels = sorted.map((j) => j.op);
    const next = datasets(sorted);
    ch.data.datasets.forEach((ds, i) => (ds.data = next[i].data as never));
    ch.update();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sorted, chartRef]);

  return (
    <ChartFrame
      fig="FIG. 03 · TWENTY JOBS"
      title="Every one of these jobs could pay far more than anyone ever turned in"
      dek={
        <>
          Roy quietly tested his top speed on twenty jobs. On &quot;NT bases&quot; he ran $2.55 for a test hour, more than double the ceiling.
          The blue bar is output that existed but was never reported. Hover a row for the hours and dollars lost.
        </>
      }
      controls={
        <Seg
          label="Sort jobs"
          value={sort}
          onChange={setSort}
          options={[
            { v: "max", label: "Top speed" },
            { v: "loss", label: "Dollars lost" },
            { v: "hours", label: "Hours worked" },
          ]}
        />
      }
      legend={
        <>
          <Key color={C.roy} kind="dot" label="Turned in" />
          <Key color={C.lincoln} kind="dot" label="Tested maximum" />
        </>
      }
      readout={
        <div className="cs-readout">
          <div>
            <span className="label-mono">Hours on these jobs</span>
            <strong>{jobsTotals.hours}</strong>
          </div>
          <div>
            <span className="label-mono">Hours wasted</span>
            <strong className="is-roy">{jobsTotals.waste} (36.4%)</strong>
          </div>
          <div>
            <span className="label-mono">Earnings forgone</span>
            <strong className="is-roy">${jobsTotals.loss.toFixed(2)}</strong>
          </div>
          <div>
            <span className="label-mono">Avg rate if uncapped</span>
            <strong className="is-lincoln">$2.01/h</strong>
          </div>
        </div>
      }
      height={620}
      source={<>Source: Roy (1952), Table 3. Maximums come from short test runs, so Roy argued they understate true potential.</>}
      table={{
        head: ["Operation", "Hours", "Max $/h", "Waste h", "Potential $", "At $1.25", "Loss $"],
        rows: jobs.map((j) => [j.op, j.hours, j.max.toFixed(2), j.waste, j.potential.toFixed(2), j.atQuota.toFixed(2), j.loss.toFixed(2)]),
      }}
    >
      <canvas ref={canvasRef} role="img" aria-label="Dumbbell chart of 20 jobs: quota earnings versus tested maximum hourly earnings" />
    </ChartFrame>
  );
}
