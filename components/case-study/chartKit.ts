"use client";

import { useEffect, useRef } from "react";
import { Chart, registerables, type ChartConfiguration } from "chart.js";
import annotationPlugin from "chartjs-plugin-annotation";

Chart.register(...registerables, annotationPlugin);

// Chart colours. Lincoln and Roy are the two identities and pass the palette validator
// (CVD ΔE 25, contrast ≥ 3:1 on white). Everything else is context grey from design.md.
export const C = {
  lincoln: "#016bc1",
  lincolnSoft: "rgba(1, 107, 193, 0.12)",
  roy: "#eb1600",
  roySoft: "rgba(235, 22, 0, 0.08)",
  ink: "#1b3139",
  muted: "#5a6f77",
  subtle: "#90a5b1",
  pale: "#c4ccd6",
  hair: "#dce0e2",
  warm: "#f9f7f4",
};

let defaultsApplied = false;
export function fonts() {
  const root = getComputedStyle(document.documentElement);
  const sans = root.getPropertyValue("--font-sans").trim() || "DM Sans, system-ui, sans-serif";
  const mono = root.getPropertyValue("--font-mono").trim() || "DM Mono, ui-monospace, monospace";
  return { sans, mono };
}

function applyDefaults() {
  if (defaultsApplied) return;
  defaultsApplied = true;
  const { sans, mono } = fonts();
  Chart.defaults.font.family = sans;
  Chart.defaults.font.size = 12;
  Chart.defaults.color = C.muted;
  Chart.defaults.borderColor = C.hair;
  Chart.defaults.plugins.legend.display = false;
  const t = Chart.defaults.plugins.tooltip;
  t.backgroundColor = C.ink;
  t.titleColor = "#ffffff";
  t.bodyColor = "#eef2f4";
  t.titleFont = { family: mono, size: 12, weight: "normal" };
  t.bodyFont = { family: sans, size: 13 };
  t.padding = 12;
  t.cornerRadius = 0;
  t.displayColors = true;
  t.boxPadding = 4;
  t.caretSize = 0;
}

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Axis presets: hairline solid grid, mono ticks, no axis border noise.
export function axis(extra: Record<string, unknown> = {}) {
  const { mono } = fonts();
  const { ticks, ...rest } = extra as { ticks?: Record<string, unknown> };
  return {
    border: { display: false },
    grid: { color: C.hair, drawTicks: false },
    ticks: { font: { family: mono, size: 11 }, color: C.muted, padding: 8, maxRotation: 0, autoSkip: true, autoSkipPadding: 12, ...ticks },
    ...rest,
  };
}
export function bareAxis(extra: Record<string, unknown> = {}) {
  const { mono } = fonts();
  return {
    border: { display: false },
    grid: { display: false },
    ticks: { font: { family: mono, size: 11 }, color: C.muted, padding: 6 },
    ...extra,
  };
}

// Annotation label preset, styled like design.md's mono labels.
export const narrow = () => typeof window !== "undefined" && window.innerWidth < 640;

// Free-floating annotations are hidden on narrow screens, where they would collide with
// the marks; pass keep = true for the few that must stay (reference-line labels).
export function note(extra: Record<string, unknown> = {}, keep = false) {
  const { mono } = fonts();
  return {
    display: keep || !narrow(),
    backgroundColor: "rgba(255,255,255,0.92)",
    color: C.ink,
    font: { family: mono, size: 11 },
    padding: { x: 6, y: 4 },
    borderRadius: 0,
    ...extra,
  };
}

/**
 * Creates the chart the first time its canvas scrolls into view, so the entry animation
 * plays when the reader gets there. Returns a ref to the live Chart instance.
 */
export function useChart(build: () => ChartConfiguration) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);
  const buildRef = useRef(build);
  buildRef.current = build;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    applyDefaults();
    const create = () => {
      if (chartRef.current) return;
      const cfg = buildRef.current();
      if (reducedMotion()) (cfg.options ??= {}).animation = false;
      chartRef.current = new Chart(canvas, cfg);
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          create();
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(canvas);
    return () => {
      io.disconnect();
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, []);

  return { canvasRef, chartRef };
}
