"use client";

import ChartFrame, { Key } from "./ChartFrame";
import { C, axis, note, useChart } from "./chartKit";
import { prices, productivityYears as YEARS } from "@/data/piece-rates";

export default function PriceGap() {
  const { canvasRef } = useChart(() => ({
    type: "line",
    data: {
      labels: YEARS.map(String),
      datasets: [
        {
          label: "Lincoln electrode price",
          data: prices.lincoln,
          borderColor: C.lincoln,
          borderWidth: 2.5,
          pointRadius: 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: C.lincoln,
          stepped: false,
          tension: 0.2,
        },
        {
          label: "Metal & metal products",
          data: prices.metals,
          borderColor: C.muted,
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 4,
          tension: 0.2,
          fill: { target: 0, above: "rgba(1,107,193,0.08)" },
        },
        {
          label: "All commodities",
          data: prices.commodities,
          borderColor: C.pale,
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 4,
          tension: 0.2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1400, easing: "easeOutQuart" },
      interaction: { mode: "index", intersect: false },
      scales: {
        x: axis({ grid: { display: false }, ticks: { ...axis().ticks, maxRotation: 0, autoSkip: true, autoSkipPadding: 18 } }),
        y: axis({ min: 0, max: 400, ticks: { ...axis().ticks, stepSize: 100 } }),
      },
      plugins: {
        tooltip: { callbacks: { label: (it) => ` ${it.dataset.label}: ${it.formattedValue}` } },
        annotation: {
          annotations: {
            low: {
              type: "label",
              xValue: "1943",
              yValue: 22,
              content: ["Electrode price halves", "while materials rise"],
              ...note({ backgroundColor: "transparent", color: C.lincoln }),
            },
            gap: {
              type: "label",
              xValue: "1963",
              yValue: 200,
              content: ["The gap: efficiency", "handed to customers"],
              ...note({ backgroundColor: "transparent", color: C.ink }),
            },
          },
        },
      },
    },
  }));

  return (
    <ChartFrame
      fig="FIG. 06 · WHERE THE GAINS WENT"
      title="While metal prices more than tripled, Lincoln's electrode cost customers only about a third more"
      dek={
        <>
          Prices indexed to 100 in 1934. Higher productivity didn&apos;t only go to wages and bonuses. It also let Lincoln cut, then hold, its
          prices, which kept volume and jobs growing.
        </>
      }
      legend={
        <>
          <Key color={C.lincoln} kind="line" label="Lincoln electrode" />
          <Key color={C.muted} kind="line" label="Metal & metal products" />
          <Key color={C.pale} kind="line" label="All commodities" />
        </>
      }
      height={380}
      source={
        <>
          Source: Fast &amp; Berg (1975), Exhibit 3A: selling price of 3/16-inch electrode against wholesale price indexes. Digitised from the
          printed chart; approximate.
        </>
      }
      table={{
        head: ["Year", "Lincoln electrode", "Metal & metal products", "All commodities"],
        rows: YEARS.map((y, k) => [y, prices.lincoln[k], prices.metals[k], prices.commodities[k]]),
      }}
    >
      <canvas ref={canvasRef} role="img" aria-label="Line chart of Lincoln electrode prices against wholesale price indexes, 1934 to 1971" />
    </ChartFrame>
  );
}
