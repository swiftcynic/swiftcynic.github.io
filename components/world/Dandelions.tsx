"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { blasts, type Blast } from "@/data/world/nuclear";
import { Poster, useWidth, whole } from "./kit";

const FIRST = 1945;
const LAST = 2017; // the most recent explosion on record

// Where each flower stands, as shares of the drawing, for wide and narrow screens.
const flowers = [
  { id: "USA", name: "United States", wide: [0.155, 0.36], narrow: [0.27, 0.24] },
  { id: "USSR", name: "Soviet Union", wide: [0.435, 0.44], narrow: [0.76, 0.33] },
  { id: "FRANCE", name: "France", wide: [0.635, 0.3], narrow: [0.13, 0.62] },
  { id: "UK", name: "United Kingdom", wide: [0.745, 0.55], narrow: [0.4, 0.66] },
  { id: "CHINA", name: "China", wide: [0.825, 0.36], narrow: [0.59, 0.7] },
  { id: "NK", name: "North Korea", wide: [0.89, 0.62], narrow: [0.72, 0.62] },
  { id: "INDIA", name: "India", wide: [0.935, 0.44], narrow: [0.84, 0.72] },
  { id: "PAKIST", name: "Pakistan", wide: [0.977, 0.58], narrow: [0.95, 0.63] },
] as const;

const all = flowers.flatMap((f) => blasts[f.id]);
const yearOf = (b: Blast) => Math.floor(b[0] / 10000);
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const COLOURS = ["#90a5b1", "#ffffff", "#ff5f46"]; // underground, in the open, used in war

type Seed = { x: number; y: number; a: number; b: Blast; name: string };

function describe({ b, name }: Seed) {
  const [date, kind, label, yieldKt] = b;
  const when = new Date(Date.UTC(Math.floor(date / 10000), (Math.floor(date / 100) % 100) - 1, date % 100)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  if (kind === 2) return `The United States dropped this bomb on ${label} on ${when}. It was not a test.`;
  const where = kind === 1 ? "in the open" : "underground";
  const called = label ? `, in a test called ${label}` : "";
  const who = `${/^(U|Sov)/.test(name) ? "The " : ""}${name}`;
  const size = yieldKt >= 1 ? ` The largest estimate of its force is ${whole(Math.round(yieldKt))} kilotons, and the Hiroshima bomb was about 15.` : "";
  return `${who} set this one off ${where} on ${when}${called}.${size}`;
}

export default function Dandelions() {
  const { ref, width } = useWidth<HTMLDivElement>(1200);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [year, setYear] = useState(LAST);
  const [playing, setPlaying] = useState(false);
  const [picked, setPicked] = useState<Seed | null>(null);
  const small = width < 700;
  const height = small ? 500 : 580;
  // One seed takes the same area on every flower, so the size of a flower is its number of explosions.
  const k = small ? Math.min(3, width / 150) : Math.min(4.9, width / 240);

  const { heads, seeds } = useMemo(() => {
    const heads = flowers.map((f) => {
      const [fx, fy] = small ? f.narrow : f.wide;
      const n = blasts[f.id].length;
      return { ...f, n, x: fx * width, y: fy * height, r: k * Math.sqrt(n) };
    });
    const seeds = heads.flatMap((h) =>
      blasts[h.id].map((b, i): Seed => {
        const a = i * GOLDEN;
        const r = k * Math.sqrt(i + 0.5);
        return { x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r, a, b, name: h.name };
      }),
    );
    return { heads, seeds };
  }, [width, height, k, small]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setYear((y) => Math.min(LAST, y + 1)), 130);
    return () => clearInterval(timer);
  }, [playing]);
  useEffect(() => {
    if (year === LAST) setPlaying(false);
  }, [year]);

  useEffect(() => {
    const el = canvas.current;
    const c = el?.getContext("2d");
    if (!el || !c) return;
    const dpr = window.devicePixelRatio || 1;
    el.width = width * dpr;
    el.height = height * dpr;
    c.scale(dpr, dpr);
    c.lineCap = "round";

    for (const h of heads) {
      const lean = small ? 6 : 22;
      c.strokeStyle = "#1b5162";
      c.lineWidth = small ? 1.5 : 2.5;
      c.beginPath();
      c.moveTo(h.x, h.y);
      c.bezierCurveTo(h.x + lean, h.y + (height - h.y) * 0.4, h.x - lean, h.y + (height - h.y) * 0.7, h.x + lean * 0.4, height);
      c.stroke();
    }
    // Leave a gap in the stems for the labels.
    for (const h of heads) {
      const half = h.name.length * (small ? 3 : 3.7) + 4;
      c.clearRect(h.x - half, h.y + h.r + (small ? 4 : 10), half * 2, small ? 30 : 38);
    }
    const long = small ? 2.6 : 5.5;
    for (const s of seeds) {
      if (yearOf(s.b) > year) continue;
      const kind = s.b[1];
      const cos = Math.cos(s.a);
      const sin = Math.sin(s.a);
      const tipX = s.x + cos * long * 0.5;
      const tipY = s.y + sin * long * 0.5;
      c.strokeStyle = c.fillStyle = COLOURS[kind];
      c.globalAlpha = kind === 0 ? 0.8 : 1;
      c.lineWidth = small ? 0.5 : 0.8;
      c.beginPath();
      // The stalk of the seed, and then three hairs that open away from the heart of the flower.
      c.moveTo(s.x - cos * long * 0.5, s.y - sin * long * 0.5);
      c.lineTo(tipX, tipY);
      for (const turn of [-0.9, 0, 0.9]) {
        c.moveTo(tipX, tipY);
        c.lineTo(tipX + Math.cos(s.a + turn) * long * 0.55, tipY + Math.sin(s.a + turn) * long * 0.55);
      }
      c.stroke();
      c.beginPath();
      c.arc(s.x - cos * long * 0.5, s.y - sin * long * 0.5, kind === 2 ? (small ? 2.6 : 4) : small ? 0.8 : 1.4, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    if (picked && yearOf(picked.b) <= year) {
      const at = seeds.find((s) => s.b === picked.b);
      if (at) {
        c.strokeStyle = "#ff9e94";
        c.lineWidth = 2;
        c.beginPath();
        c.arc(at.x, at.y, small ? 6 : 9, 0, Math.PI * 2);
        c.stroke();
      }
    }
  }, [heads, seeds, year, width, height, small, picked]);

  function find(e: PointerEvent<HTMLCanvasElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - box.left;
    const py = e.clientY - box.top;
    let best: Seed | null = null;
    let reach = e.pointerType === "mouse" ? 12 : 26;
    for (const s of seeds) {
      if (yearOf(s.b) > year) continue;
      const away = Math.hypot(s.x - px, s.y - py);
      if (away < reach) {
        reach = away;
        best = s;
      }
    }
    if (best) setPicked(best);
  }

  const soFar = all.filter((b) => yearOf(b) <= year).length;
  const open = all.filter((b) => b[1] === 1).length;

  return (
    <Poster
      theme="dusk"
      title="Every seed on these dandelions is a nuclear bomb that somebody has set off"
      intro={
        <>
          <p>
            There have been {whole(all.length)} recorded nuclear explosions since 1945. Two of them destroyed Hiroshima and Nagasaki. Nearly
            all the others were tests, and {open} of those went off in the open, where the fallout drifted on the wind like seeds.
          </p>
          <p>
            The Americans named some of their tests after cheeses, so the list includes a Brie, a Stilton and a Gouda. Nobody has set one
            off since 2017, but the last treaty that limited American and Russian arsenals ran out in February 2026.
          </p>
        </>
      }
      howTo="Each seed is one explosion, and the flowers fill from the middle outwards in order of date. The size of a flower shows how many explosions a country has set off. The height of its stem has no meaning."
      sources={[
        { label: "the SIPRI catalogue of nuclear explosions from 1945 to 1998", href: "https://github.com/data-is-plural/nuclear-explosions" },
        { label: "the Arms Control Association", href: "https://www.armscontrol.org/factsheets/nuclear-testing-tally" },
      ]}
      issue={{ label: "disarmament", href: "https://www.un.org/en/global-issues/disarmament" }}
      table={{
        caption: "Recorded nuclear explosions by country",
        head: ["Country", "In the open", "Underground", "Total"],
        rows: heads.map((h) => {
          const under = blasts[h.id].filter((b) => b[1] === 0).length;
          return [h.name, h.n - under, under, whole(h.n)];
        }),
      }}
    >
      <div className="dusk-controls">
        <button
          type="button"
          onClick={() => {
            setPicked(null);
            if (!playing && year === LAST) setYear(FIRST);
            setPlaying((p) => !p);
          }}
        >
          {playing ? "Pause" : "Watch them grow"}
        </button>
        <input
          type="range"
          min={FIRST}
          max={LAST}
          value={year}
          aria-label="Show explosions up to this year"
          onChange={(e) => {
            setPlaying(false);
            setPicked(null);
            setYear(Number(e.target.value));
          }}
        />
        <span className="dusk-count">
          <strong>{whole(soFar)}</strong> by {year}
        </span>
      </div>
      <ul className="poster-key">
        <li><i style={{ background: COLOURS[1] }} />Set off in the open</li>
        <li><i style={{ background: COLOURS[0] }} />Set off underground</li>
        <li><i style={{ background: COLOURS[2] }} />Dropped on a city</li>
      </ul>
      <div ref={ref} className="poster-art dusk-field" style={{ height }}>
        <canvas
          ref={canvas}
          style={{ width, height }}
          role="img"
          aria-label="Eight dandelions sized by the number of nuclear explosions each country has set off. The American and Soviet flowers dwarf the others."
          onPointerMove={find}
          onPointerDown={find}
        />
        {heads.map((h) => (
          <span key={h.id} className="dusk-label" style={{ left: h.x, top: h.y + h.r + (small ? 4 : 10) }}>
            {h.name}
            <b>{whole(blasts[h.id].filter((b) => yearOf(b) <= year).length)}</b>
          </span>
        ))}
      </div>
      <p className="poster-readout" aria-live="polite">
        {picked ? describe(picked) : "Point at a seed, or tap one, to find out when it went off and what it was called."}
      </p>
    </Poster>
  );
}
