"use client";

import { useMemo, useState, type PointerEvent } from "react";
import { blossoms } from "@/data/world/blossoms";
import { Poster, useWidth } from "./kit";

const FIRST = 812;
const LAST = 2026;
const RECENT = 1997;
const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;
const OLD_MEAN = mean(blossoms.filter(([y]) => y < 1850).map(([, d]) => d));
const NEW_MEAN = mean(blossoms.filter(([y]) => y >= RECENT).map(([, d]) => d));

// Day 91 is 1 April, except in leap years, when it is 31 March.
function dateOf(year: number, day: number) {
  const date = new Date(Date.UTC(2000, 0, 1));
  date.setUTCFullYear(year, 0, day);
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
}

const TICKS = [
  { day: 84, label: "25 Mar" },
  { day: 94, label: "4 Apr" },
  { day: 105, label: "15 Apr" },
  { day: 115, label: "25 Apr" },
  { day: 124, label: "4 May" },
];

// Five round petals around the origin.
const PETALS = Array.from({ length: 5 }, (_, i) => {
  const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
  const at = (r: number, turn: number) => `${(Math.cos(a + turn) * r).toFixed(2)} ${(Math.sin(a + turn) * r).toFixed(2)}`;
  return `M0 0C${at(0.75, -0.75)} ${at(1.15, -0.4)} ${at(0.9, 0)}C${at(1.15, 0.4)} ${at(0.75, 0.75)} 0 0Z`;
}).join("");

const centuries = Array.from({ length: 13 }, (_, i) => 800 + i * 100).map((c) => {
  const days = blossoms.filter(([y]) => y >= c && y < c + 100).map(([, d]) => d);
  return [`${c} to ${c === 2000 ? LAST : c + 99}`, days.length, dateOf(2001, Math.round(mean(days)))];
});

export default function CherryTree() {
  const { ref, width } = useWidth<HTMLDivElement>(1200);
  const [picked, setPicked] = useState(blossoms.findIndex(([y]) => y === 2023));
  const small = width < 640;
  const height = small ? 470 : 600;
  const left = small ? 86 : 150;
  const right = width - (small ? 14 : 40);
  const top = small ? 104 : 124;
  const bottom = height - 54;

  const tree = useMemo(() => {
    const y = (day: number) => top + ((day - 82) / (125 - 82)) * (bottom - top);
    const branch = (x: number) => {
      const t = (x - left) / (right - left);
      const wave = Math.sin(t * 8 + 0.6) * 5 + Math.sin(t * 19) * 2.5;
      return (small ? 74 : 86) - Math.sin(t * Math.PI * 0.9 + 0.35) * (small ? 22 : 34) + wave * (small ? 0.5 : 1);
    };
    const count = Math.round((right - left) / (small ? 11 : 17));
    const span = (LAST + 1 - FIRST) / count;
    const strands = Array.from({ length: count }, (_, s) => {
      const x = left + ((s + 0.5) / count) * (right - left);
      const sway = (yy: number) => x + Math.sin(yy / 70 + s * 1.7) * (small ? 1.5 : 3);
      const marks = blossoms.flatMap(([year, day], i) =>
        Math.floor((year - FIRST) / span) === s ? [{ i, year, x: sway(y(day)) + ((i % 3) - 1) * (small ? 2.5 : 4.5), y: y(day), turn: (year * 47) % 72 }] : [],
      );
      const start = branch(x);
      const end = Math.max(start + 26, ...marks.map((m) => m.y));
      let d = `M${x} ${start.toFixed(1)}`;
      for (let yy = start + 12; yy < end; yy += 12) d += `L${sway(yy).toFixed(1)} ${yy.toFixed(1)}`;
      return { s, x, d, marks };
    });
    const xOf = (year: number) => left + ((year - FIRST) / (LAST + 1 - FIRST)) * (right - left);
    // The bough is thick by the trunk and thins out towards the present, with a few knots along the way.
    const thick = (t: number) => (small ? 9 : 19) * (1 - t) ** 1.3 + 1.6 + Math.max(0, Math.sin(t * 31)) * (small ? 0.8 : 2) * (1 - t);
    const steps = 80;
    const along = Array.from({ length: steps + 1 }, (_, i) => ({ t: i / steps, x: left + (i / steps) * (right - left) }));
    const upper = along.map(({ t, x }) => `L${x.toFixed(1)} ${(branch(x) - thick(t)).toFixed(1)}`).join("");
    const lower = [...along].reverse().map(({ x }) => `L${x.toFixed(1)} ${(branch(x) + 1.5).toFixed(1)}`).join("");
    const b = branch(left);
    const u = small ? 0.42 : 1; // the trunk is drawn for a wide screen and shrinks on a phone
    const tx = left - 52 * u;
    const at = (x: number, y: number) => `${(tx + x * u).toFixed(1)} ${y.toFixed(1)}`;
    const trunk =
      `M${at(-62, height)}C${at(-34, height - 12)} ${at(-22, height - 40)} ${at(-20, height - 96)}` +
      `C${at(-18, height - 190)} ${at(-36, height - 250)} ${at(-24, b + 120)}` +
      `C${at(-20, b + 80)} ${at(-34, b + 48)} ${at(-58, b + 22)}L${at(-54, b + 16)}` + // an old limb that broke off
      `C${at(-30, b + 34)} ${at(-14, b + 44)} ${at(-8, b + 50)}` +
      `C${at(4, b + 10)} ${at(26, b - 14)} ${left} ${(b - thick(0)).toFixed(1)}${upper}${lower}` +
      `C${at(38, b + 12)} ${at(26, b + 60)} ${at(20, b + 120)}` +
      `C${at(10, height - 260)} ${at(28, height - 190)} ${at(24, height - 96)}` +
      `C${at(24, height - 50)} ${at(40, height - 14)} ${at(84, height)}` +
      `L${at(38, height)}Q${at(20, height - 16)} ${at(6, height)}Z`;
    // Bare twigs that reach up from the bough. They carry no data.
    const twigs = [0.05, 0.16, 0.31, 0.47, 0.63, 0.8].map((t, i) => {
      const x = left + t * (right - left);
      const y0 = branch(x) - thick(t) + 2;
      const reach = (small ? 26 : 74) * (1 - t * 0.55);
      const rise = Math.min(y0 - 4, (small ? 20 : 34) * (1 - t * 0.4) + (i % 2) * 6);
      const w = (small ? 2 : 4) * (1 - t * 0.6);
      return `M${x - w} ${y0}Q${x + reach * 0.35} ${y0 - rise * 0.5} ${x + reach} ${y0 - rise}Q${x + reach * 0.4} ${y0 - rise * 0.3} ${x + w * 1.6} ${y0}Z`;
    });
    return { y, strands, xOf, trunk: trunk + twigs.join("") };
  }, [left, right, top, bottom, small, height]);

  const [year, day] = blossoms[picked];
  const spot = tree.strands.flatMap((s) => s.marks).find((m) => m.i === picked)!;
  const gap = Math.round(OLD_MEAN - day);

  function find(e: PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - box.left;
    const py = e.clientY - box.top;
    let best = -1;
    let reach = e.pointerType === "mouse" ? 22 : 34;
    for (const s of tree.strands)
      for (const m of s.marks) {
        const away = Math.hypot(m.x - px, m.y - py);
        if (away < reach) {
          reach = away;
          best = m.i;
        }
      }
    if (best >= 0) setPicked(best);
  }

  return (
    <Poster
      theme="cherry"
      title="Kyoto's cherry trees now bloom eleven days earlier than they did for a thousand years"
      intro={
        <>
          <p>
            Monks, nobles and court officials in Kyoto wrote down when the cherry trees were in full bloom, because that was the day to
            hold a party under them. Their diaries go back to the year 812, which makes them one of the longest climate records we have.
          </p>
          <p>
            Before 1850 the trees usually reached full bloom around 15 April. In the past thirty years the average has been 4 April, and
            every single one of those springs came earlier than the old average.
          </p>
        </>
      }
      howTo="Each blossom is one spring, and it hangs lower on the tree when the bloom came later that year. Time runs from the trunk on the left to the tip of the branch on the right. Springs with no surviving record are left out."
      sources={[
        { label: "Yasuyuki Aono's reconstruction of the Kyoto diaries", href: "https://github.com/GMU-CherryBlossomCompetition/peak-bloom-prediction/tree/main/data" },
        { label: "Our World in Data", href: "https://ourworldindata.org/grapher/date-of-the-peak-cherry-tree-blossom-in-kyoto" },
      ]}
      issue={{ label: "climate change", href: "https://www.un.org/en/global-issues/climate-change" }}
      table={{ caption: "Average date of full bloom in Kyoto", head: ["Years", "Springs recorded", "Average date"], rows: centuries }}
    >
      <p className="poster-readout" aria-live="polite">
        In <strong>{year}</strong> the trees were in full bloom on <strong>{dateOf(year, day)}</strong>, which is{" "}
        {gap === 0 ? "the same day as" : `${Math.abs(gap)} ${Math.abs(gap) === 1 ? "day" : "days"} ${gap > 0 ? "earlier" : "later"} than`} the
        average before 1850.
      </p>
      <div ref={ref} className="poster-art">
        <svg
          width={width}
          height={height}
          role="img"
          aria-label="A weeping cherry tree with a blossom for every recorded spring since 812. The most recent blossoms sit much higher than the rest."
          onPointerMove={find}
          onPointerDown={find}
        >
          <path className="cherry-trunk" d={tree.trunk} />
          {TICKS.map((t) => (
            <g key={t.day} className={t.day === 105 ? "cherry-tick usual" : "cherry-tick"}>
              <line x1={left - (small ? 0 : 6)} x2={right} y1={tree.y(t.day)} y2={tree.y(t.day)} />
              <text x={small ? 0 : 4} y={tree.y(t.day) + 4}>
                {t.label}
              </text>
            </g>
          ))}
          {tree.strands.map((s) => (
            <g key={s.s} className="cherry-strand" style={{ animationDelay: `${-(s.s % 9) * 0.7}s` }}>
              <path d={s.d} />
              {s.marks.map((m) => (
                <path
                  key={m.i}
                  className={m.year >= RECENT ? "blossom recent" : "blossom"}
                  d={PETALS}
                  transform={`translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) rotate(${m.turn}) scale(${m.year >= RECENT ? (small ? 5 : 7.5) : small ? 4.4 : 6.5})`}
                />
              ))}
            </g>
          ))}
          <circle className="cherry-ring" cx={spot.x} cy={spot.y} r={small ? 8 : 11} />
          {!small && <g className="cherry-note">
            <text x={right} y={tree.y(116.5)} textAnchor="end">
              <tspan className="strong">Since {RECENT}</tspan>
              <tspan x={right} dy="18">
                no blossom has
              </tspan>
              <tspan x={right} dy="18">
                hung below {dateOf(2001, Math.max(...blossoms.filter(([y]) => y >= RECENT).map(([, d]) => d)))}
              </tspan>
            </text>
          </g>}
          {[900, 1200, 1500, 1800, 2000].map((y) => (
            <text key={y} className="cherry-year" x={tree.xOf(y)} y={height - 14} textAnchor="middle">
              {y}
            </text>
          ))}
        </svg>
      </div>
    </Poster>
  );
}
