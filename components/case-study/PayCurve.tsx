"use client";

import { useEffect, useRef, useState } from "react";
import ChartFrame, { Key } from "./ChartFrame";
import { C, axis, note, useChart } from "./chartKit";
import { ROY_BASE_RATE as BASE, ROY_QUOTA as QUOTA } from "@/data/piece-rates";

const XS = Array.from({ length: 226 }, (_, i) => Math.round((0.25 + i * 0.01) * 100) / 100);
const roy = (x: number) => Math.max(BASE, Math.min(x, QUOTA));
const royAfterCut = (x: number) => Math.max(BASE, Math.min(x / 2, QUOTA));
const lincoln = (x: number) => x;
const money = (v: number) => `$${v.toFixed(2)}`;

export default function PayCurve() {
  const [pace, setPace] = useState(1.9);
  const [breakQuota, setBreakQuota] = useState(false);
  const state = useRef({ pace, breakQuota });
  state.current = { pace, breakQuota };

  const { canvasRef, chartRef } = useChart(() => ({
    type: "line",
    data: {
      datasets: [
        {
          label: "Lincoln rule",
          data: XS.map((x) => ({ x, y: lincoln(x) })),
          borderColor: C.lincoln,
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 0,
        },
        {
          label: "Roy's shop",
          data: XS.map((x) => ({ x, y: roy(x) })),
          borderColor: C.roy,
          borderWidth: 2.5,
          pointRadius: 0,
          pointHoverRadius: 0,
        },
        {
          label: "Roy, after the retime",
          data: XS.map((x) => ({ x, y: royAfterCut(x) })),
          borderColor: C.roy,
          borderDash: [5, 4],
          borderWidth: 1.5,
          pointRadius: 0,
          pointHoverRadius: 0,
          hidden: !state.current.breakQuota,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 700 },
      events: [],
      scales: {
        x: axis({
          type: "linear",
          min: 0.25,
          max: 2.5,
          ticks: { ...axis().ticks, stepSize: 0.25, callback: (v: unknown) => money(Number(v)) },
          title: { display: true, text: "What your effort could earn per hour at the piece price", color: C.muted },
        }),
        y: axis({
          min: 0.5,
          max: 2.5,
          ticks: { ...axis().ticks, stepSize: 0.25, callback: (v: unknown) => money(Number(v)) },
          title: { display: true, text: "Take-home per hour", color: C.muted },
        }),
      },
      plugins: {
        tooltip: { enabled: false },
        annotation: {
          annotations: {
            goldbrick: {
              type: "box",
              xMin: 0.25,
              xMax: BASE,
              backgroundColor: "rgba(90,111,119,0.07)",
              borderWidth: 0,
              label: { ...note({ backgroundColor: "transparent", color: C.muted }), content: ["Goldbricking", "zone"], position: { x: "center", y: "start" } },
            },
            quota: {
              type: "box",
              xMin: QUOTA,
              xMax: 2.5,
              yMin: 0.5,
              yMax: QUOTA,
              backgroundColor: C.roySoft,
              borderWidth: 0,
              label: {
                ...note({ backgroundColor: "transparent", color: C.roy }),
                content: ["Quota restriction zone:", "extra output is hidden or never made"],
                position: { x: "end", y: "end" },
              },
            },
            pace: {
              type: "line",
              xMin: state.current.pace,
              xMax: state.current.pace,
              borderColor: C.ink,
              borderWidth: 1,
            },
            pl: { type: "point", xValue: state.current.pace, yValue: lincoln(state.current.pace), radius: 6, backgroundColor: C.lincoln, borderColor: "#fff", borderWidth: 2 },
            pr: { type: "point", xValue: state.current.pace, yValue: roy(state.current.pace), radius: 6, backgroundColor: C.roy, borderColor: "#fff", borderWidth: 2 },
          },
        },
      },
    },
  }));

  useEffect(() => {
    const ch = chartRef.current;
    if (!ch) return;
    const a = (ch.options.plugins as { annotation: { annotations: Record<string, Record<string, number>> } }).annotation.annotations;
    a.pace.xMin = pace;
    a.pace.xMax = pace;
    a.pl.xValue = pace;
    a.pl.yValue = lincoln(pace);
    a.pr.xValue = pace;
    a.pr.yValue = breakQuota && pace > QUOTA ? pace : roy(pace);
    ch.data.datasets[2].hidden = !breakQuota;
    ch.update("none");
  }, [pace, breakQuota, chartRef]);

  const royNow = roy(pace);
  const idle = pace > QUOTA ? 8 - (8 * QUOTA) / pace : 0;
  const marginalRoy = breakQuota && pace > QUOTA ? "full, once" : pace < BASE || pace >= QUOTA ? "0¢" : "full price";
  const zone = pace < BASE ? "goldbrick" : pace > QUOTA ? "quota" : "middle";

  return (
    <ChartFrame
      fig="FIG. 02 · INTERACTIVE MODEL"
      title="Drag the slider: what does one more unit of effort pay?"
      dek={
        <>
          Same job, two rulebooks. Under Lincoln&apos;s rule every extra piece is paid. In Roy&apos;s shop the line is flat at both ends: below
          85¢ the guarantee pays you anyway, and above $1.25 the group, and the fear of a retime, stop you.
        </>
      }
      controls={
        <div className="cs-slider">
          <label htmlFor="pace" className="label-mono">
            Your pace on this job: <strong>{money(pace)}/h</strong>
          </label>
          <input id="pace" type="range" min={0.25} max={2.5} step={0.01} value={pace} onChange={(e) => setPace(Number(e.target.value))} />
          <label className="cs-check">
            <input type="checkbox" checked={breakQuota} onChange={(e) => setBreakQuota(e.target.checked)} />
            What if Roy turned in everything?
          </label>
        </div>
      }
      legend={
        <>
          <Key color={C.lincoln} kind="line" label="Lincoln: price can't be cut" />
          <Key color={C.roy} kind="line" label="Roy's shop" />
        </>
      }
      readout={
        <div className={`cs-readout cs-readout-${zone}`}>
          <div>
            <span className="label-mono">Lincoln take-home</span>
            <strong className="is-lincoln">{money(pace)}</strong>
          </div>
          <div>
            <span className="label-mono">Roy take-home</span>
            <strong className="is-roy">{money(breakQuota && pace > QUOTA ? pace : royNow)}</strong>
          </div>
          <div>
            <span className="label-mono">Next piece pays Roy</span>
            <strong>{marginalRoy}</strong>
          </div>
          <div>
            <span className="label-mono">Hours idled per 8h day</span>
            <strong>{breakQuota ? "0.0" : idle.toFixed(1)}</strong>
          </div>
          <p className="cs-readout-note">
            {breakQuota && pace > QUOTA
              ? `Today Roy pockets ${money(pace)}/h. Then, as Starkey warned, the Methods Department retimes the job and "cuts the price in half". From tomorrow the same effort pays ${money(royAfterCut(pace))}/h (dashed line).`
              : zone === "goldbrick"
                ? "Below the base rate, working harder changes nothing in the pay packet. This is where goldbricking lives."
                : zone === "quota"
                  ? `Roy can work at ${money(pace)}/h but turns in $1.25. To stay under the ceiling he idles ${idle.toFixed(1)} hours of every 8-hour day.`
                  : "In this narrow band, and only here, both systems reward effort the same way."}
          </p>
        </div>
      }
      source={
        <>
          Illustrative model built from the rules each source describes: Roy&apos;s 85¢ guarantee and $1.25 quota (Roy 1952, pp. 427–433), and
          Lincoln&apos;s straight piecework with protected prices (Fast &amp; Berg 1975, pp. 5–6). Plotted on Roy&apos;s 1945 dollar scale. The
          price-halving scenario quotes Jack Starkey (Roy, p. 430).
        </>
      }
    >
      <canvas ref={canvasRef} role="img" aria-label="Line chart comparing take-home pay against effort under Lincoln's rule and in Roy's shop" />
    </ChartFrame>
  );
}
