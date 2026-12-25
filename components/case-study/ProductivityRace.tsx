"use client";

import { useEffect, useRef, useState } from "react";
import ChartFrame, { Key } from "./ChartFrame";
import { C, axis, note, reducedMotion, useChart } from "./chartKit";
import { productivity, productivityYears as YEARS } from "@/data/piece-rates";
import RollText from "@/components/RollText";

const FIRST = YEARS[0];
const LAST = YEARS[YEARS.length - 1];
const upTo = (arr: number[], year: number) => arr.map((v, i) => (YEARS[i] <= year ? v : null));

export default function ProductivityRace() {
  const [year, setYear] = useState(LAST);
  const [playing, setPlaying] = useState(false);
  const yearRef = useRef(year);
  yearRef.current = year;

  const { canvasRef, chartRef } = useChart(() => ({
    type: "line",
    data: {
      labels: YEARS.map(String),
      datasets: [
        {
          label: "Lincoln Electric",
          data: upTo(productivity.lincoln, yearRef.current),
          borderColor: C.lincoln,
          backgroundColor: C.lincolnSoft,
          borderWidth: 2.5,
          pointRadius: 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: C.lincoln,
          tension: 0.25,
          fill: { target: 1 },
        },
        {
          label: "All manufacturing",
          data: upTo(productivity.manufacturing, yearRef.current),
          borderColor: C.muted,
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 4,
          tension: 0.25,
        },
        {
          label: "Durable goods",
          data: upTo(productivity.durable, yearRef.current),
          borderColor: C.pale,
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 4,
          tension: 0.25,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1400, easing: "easeOutQuart" },
      interaction: { mode: "index", intersect: false },
      layout: { padding: { right: 8 } },
      scales: {
        x: axis({ grid: { display: false }, ticks: { ...axis().ticks, maxRotation: 0, autoSkip: true, autoSkipPadding: 18 } }),
        y: axis({ min: 0, max: 800, ticks: { ...axis().ticks, stepSize: 100 } }),
      },
      plugins: {
        tooltip: {
          callbacks: {
            title: (items) => items[0].label,
            label: (it) => ` ${it.dataset.label}: ${it.formattedValue}`,
            afterBody: (items) => {
              const i = items[0].dataIndex;
              return `Lincoln ÷ manufacturing: ${(productivity.lincoln[i] / productivity.manufacturing[i]).toFixed(1)}×`;
            },
          },
        },
        annotation: {
          annotations: {
            nolay: {
              type: "line",
              xMin: "1951",
              xMax: "1951",
              borderColor: C.hair,
              borderWidth: 1,
              label: note({ content: ["1951: last layoff,", "guarantee trials"], position: "end", yAdjust: 6 }),
            },
            guar: {
              type: "line",
              xMin: "1958",
              xMax: "1958",
              borderColor: C.hair,
              borderWidth: 1,
              label: note({ content: ["1958: job guarantee", "formalised"], position: "end", yAdjust: 50 }),
            },
            war: {
              type: "label",
              xValue: "1943",
              yValue: 470,
              content: ["Wartime peak"],
              ...note({ backgroundColor: "transparent", color: C.muted }),
            },
          },
        },
      },
    },
  }));

  useEffect(() => {
    const ch = chartRef.current;
    if (!ch) return;
    ch.data.datasets[0].data = upTo(productivity.lincoln, year);
    ch.data.datasets[1].data = upTo(productivity.manufacturing, year);
    ch.data.datasets[2].data = upTo(productivity.durable, year);
    ch.update(playing ? "none" : undefined);
  }, [year, playing, chartRef]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setYear((y) => {
        if (y >= LAST) {
          setPlaying(false);
          return LAST;
        }
        return y + 1;
      });
    }, reducedMotion() ? 20 : 140);
    return () => window.clearInterval(id);
  }, [playing]);

  const i = year - FIRST;
  const ratio = productivity.lincoln[i] / productivity.manufacturing[i];

  return (
    <ChartFrame
      fig="FIG. 05 · LINCOLN ELECTRIC, 1934–1971"
      title="Lincoln's workers started level with the rest of US industry and then pulled far ahead"
      dek={
        <>
          Productivity per production worker, all three series indexed to 100 in 1934, so this compares growth, not levels. Press play to
          replay four decades, or drag through the years.
        </>
      }
      controls={
        <div className="cs-slider">
          <div className="cs-play-row">
            <button
              type="button"
              className="btn btn-primary cs-play"
              onClick={() => {
                if (!playing && year >= LAST) setYear(FIRST);
                setPlaying((p) => !p);
              }}
            >
              <RollText>{playing ? "Pause" : year >= LAST ? "Replay 1934 → 1971" : "Play"}</RollText>
            </button>
            <label htmlFor="yr" className="label-mono">
              Year <strong>{year}</strong>
            </label>
          </div>
          <input
            id="yr"
            type="range"
            min={FIRST}
            max={LAST}
            step={1}
            value={year}
            onChange={(e) => {
              setPlaying(false);
              setYear(Number(e.target.value));
            }}
          />
        </div>
      }
      legend={
        <>
          <Key color={C.lincoln} kind="line" label="Lincoln Electric" />
          <Key color={C.muted} kind="line" label="All manufacturing" />
          <Key color={C.pale} kind="line" label="Durable goods" />
        </>
      }
      readout={
        <div className="cs-readout">
          <div>
            <span className="label-mono">Lincoln index</span>
            <strong className="is-lincoln">{productivity.lincoln[i]}</strong>
          </div>
          <div>
            <span className="label-mono">All manufacturing</span>
            <strong>{productivity.manufacturing[i]}</strong>
          </div>
          <div>
            <span className="label-mono">Lincoln grew faster by</span>
            <strong className="is-lincoln">{ratio.toFixed(1)}×</strong>
          </div>
        </div>
      }
      source={
        <>
          Source: Fast &amp; Berg (1975), Exhibit 3C. The exhibit is a printed chart with no table, so values were digitised by eye and are
          approximate. Growth alone doesn&apos;t prove piece rates caused it.
        </>
      }
      table={{
        head: ["Year", "Lincoln", "All manufacturing", "Durable goods"],
        rows: YEARS.map((y, k) => [y, productivity.lincoln[k], productivity.manufacturing[k], productivity.durable[k]]),
      }}
    >
      <canvas ref={canvasRef} role="img" aria-label="Line chart of productivity indexes for Lincoln Electric and US manufacturing, 1934 to 1971" />
    </ChartFrame>
  );
}
