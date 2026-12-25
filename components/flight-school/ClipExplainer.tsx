"use client";

import { useEffect, useState, type ReactNode } from "react";
import ChartFrame, { Key, Seg } from "@/components/case-study/ChartFrame";
import { C, axis, note, useChart } from "@/components/case-study/chartKit";

const R = Array.from({ length: 201 }, (_, i) => +(i * 0.01).toFixed(2));
const clip = (r: number, e: number) => Math.min(Math.max(r, 1 - e), 1 + e);
const series = (A: number, e: number) => ({
  raw: R.map((r) => ({ x: r, y: r * A })),
  obj: R.map((r) => ({ x: r, y: Math.min(r * A, clip(r, e) * A) })),
});

type Sign = "pos" | "neg";

/** Typeset maths, pre-rendered on the server (see Tex.tsx). */
type Props = { math: { dek: ReactNode; good: ReactNode; bad: ReactNode; eps: ReactNode; ratio: ReactNode; source: ReactNode } };

// Chart.js can only set one font per label, so "1 ± ϵ" is drawn as a small picture: upright digits, italic epsilon.
const UPRIGHT = "17px KaTeX_Main";
const ITALIC = "italic 17px KaTeX_Math";
function limitLabel(op: "−" | "+") {
  const scale = 3;
  const [w, h] = [44, 22];
  const canvas = document.createElement("canvas");
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  ctx.fillStyle = C.ink;
  let x = 2;
  for (const [text, font, gap] of [["1", UPRIGHT, 4], [op, UPRIGHT, 4], ["ϵ", ITALIC, 0]] as const) {
    ctx.font = font;
    ctx.fillText(text, x, 16);
    x += ctx.measureText(text).width + gap;
  }
  return { content: canvas, width: w, height: h };
}

export default function ClipExplainer({ math }: Props) {
  const [eps, setEps] = useState(0.2);
  const [sign, setSign] = useState<Sign>("pos");
  const A = sign === "pos" ? 1 : -1;

  const bands = (e: number) => ({
    lo: { type: "line" as const, xMin: 1 - e, xMax: 1 - e, borderColor: C.subtle, borderWidth: 1, borderDash: [4, 4], label: { ...note({}, true), display: true, ...limitLabel("−"), position: "start" as const } },
    hi: { type: "line" as const, xMin: 1 + e, xMax: 1 + e, borderColor: C.subtle, borderWidth: 1, borderDash: [4, 4], label: { ...note({}, true), display: true, ...limitLabel("+"), position: "start" as const } },
    trust: { type: "box" as const, xMin: 1 - e, xMax: 1 + e, backgroundColor: "rgba(1,107,193,0.06)", borderWidth: 0 },
  });

  const { chartRef, canvasRef } = useChart(() => {
    const s = series(A, eps);
    return {
      type: "line",
      data: {
        datasets: [
          { label: "Clipped objective", data: s.obj, borderColor: C.roy, backgroundColor: C.roy, borderWidth: 3, pointRadius: 0, pointHoverRadius: 5 },
          { label: "Without clipping", data: s.raw, borderColor: C.subtle, backgroundColor: C.subtle, borderWidth: 2, borderDash: [6, 5], pointRadius: 0, pointHoverRadius: 4 },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        parsing: false,
        interaction: { mode: "nearest", axis: "x", intersect: false },
        scales: {
          x: axis({ type: "linear", min: 0, max: 2, ticks: { stepSize: 0.2, callback: (v: number | string) => Number(v).toFixed(1) } }),
          y: axis({ min: -2, max: 2, title: { display: true, text: "Objective", color: C.muted }, ticks: { stepSize: 0.5 } }),
        },
        plugins: {
          annotation: { annotations: bands(eps) },
          tooltip: {
            callbacks: {
              title: (items) => `Probability ratio ${Number(items[0].parsed.x).toFixed(2)}`,
              label: (ctx) => ` ${ctx.dataset.label}: ${Number(ctx.parsed.y).toFixed(2)}`,
            },
          },
        },
      },
    };
  });

  const redraw = (nextEps: number, nextSign: Sign) => {
    const ch = chartRef.current;
    if (!ch) return;
    const s = series(nextSign === "pos" ? 1 : -1, nextEps);
    ch.data.datasets[0].data = s.obj;
    ch.data.datasets[1].data = s.raw;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (ch.options.plugins as any).annotation.annotations = bands(nextEps);
    ch.update("none");
  };

  // The label pictures need the maths fonts; redraw them if the chart was built before the fonts arrived.
  useEffect(() => {
    let live = true;
    Promise.all([document.fonts.load(UPRIGHT, "1"), document.fonts.load(ITALIC, "ϵ")]).then(() => live && redraw(eps, sign));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ChartFrame
      fig="Figure 4"
      title="PPO has a safety rail that stops one update from changing the pilot too much"
      dek={math.dek}
      controls={
        <div className="fs-clip-ctrl">
          <Seg
            label="Advantage"
            value={sign}
            onChange={(v) => {
              setSign(v);
              redraw(eps, v);
            }}
            options={[
              { v: "pos", label: math.good },
              { v: "neg", label: math.bad },
            ]}
          />
          <div className="cs-slider">
            <label htmlFor="fs-eps" className="label-mono">
              Clip range <strong className="fs-nocase">{math.eps} <span className="tex-num">{eps.toFixed(2)}</span></strong>
            </label>
            <input
              id="fs-eps"
              type="range"
              min={0.05}
              max={0.5}
              step={0.01}
              value={eps}
              onChange={(e) => {
                const v = Number(e.target.value);
                setEps(v);
                redraw(v, sign);
              }}
            />
          </div>
        </div>
      }
      legend={
        <>
          <Key color={C.roy} kind="line" label="PPO-Clip objective" />
          <Key color={C.subtle} kind="line" label="Without clipping" />
        </>
      }
      height={380}
      xTitle={math.ratio}
      source={math.source}
      readout={
        <p className="fs-clip-note">
          {A > 0
            ? `Good action: making it more likely pays off only until it's ${Math.round(eps * 100)}% more likely than before. Beyond that PPO gains nothing, so it stops pushing.`
            : `Bad action: PPO makes it less likely, but stops caring once it's ${Math.round(eps * 100)}% less likely. No single batch of crashes can wipe out what the pilot already knows.`}
        </p>
      }
    >
      <canvas ref={canvasRef} role="img" aria-label="Line chart of the PPO clipped objective against the probability ratio" />
    </ChartFrame>
  );
}
