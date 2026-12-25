"use client";

import { useState } from "react";
import { pockets, type Pocket } from "@/data/world/pockets";
import { Poster } from "./kit";

// Real sizes in centimetres, held upright.
const things = [
  { id: "new", label: "iPhone 18 Pro Max", noun: "the iPhone 18 Pro Max", w: 7.8, h: 16.34 },
  { id: "old", label: "First iPhone from 2007", noun: "the first iPhone", w: 6.1, h: 11.5 },
  { id: "passport", label: "Passport", noun: "a passport", w: 8.8, h: 12.5 },
];
type Thing = (typeof things)[number];

const women = pockets.filter((p) => p[2] === "w");
const men = pockets.filter((p) => p[2] === "m");
const shallow = (list: Pocket[], t: Thing) => list.filter((p) => p[3] < t.h).length;
const average = (list: Pocket[]) => (list.reduce((sum, p) => sum + p[3], 0) / list.length).toFixed(1);

// The outline follows the one The Pudding drew from the same measurements.
function outline([, , , deep, side, rivet, wide, opening, cutout]: Pocket) {
  const base = cutout
    ? `L${wide - 3} ${deep}Q${wide * 0.8} ${deep * 0.8} ${wide} ${side}`
    : `Q${wide / 2} ${deep + 2} ${wide} ${side}`;
  return `M0 0L0 ${deep}${base}L${wide} ${rivet}Q${opening / 2} ${0.4 * wide} ${wide - opening} 0Z`;
}

const HEAD = 6; // room above the pocket for whatever sticks out

function Drawing({ p, thing, room }: { p: Pocket; thing: Thing; room: number }) {
  const x = 0.6;
  const top = p[3] - thing.h; // its foot rests on the deepest point
  const mouth = p[5]; // the cloth covers everything below the lower rivet
  return (
    <svg viewBox={`-1 ${-HEAD} 20 ${HEAD + room}`} aria-hidden="true">
      <svg x={-1} y={-HEAD} width={20} height={HEAD + mouth} viewBox={`-1 ${-HEAD} 20 ${HEAD + mouth}`}>
      <g className="pocket-thing" style={{ transform: `translateY(${top}px)` }}>
        <rect x={x} y={0} width={thing.w} height={thing.h} rx={thing.id === "passport" ? 0.4 : 1.2} />
        {thing.id === "passport" ? (
          <circle cx={x + thing.w / 2} cy={thing.h * 0.42} r={1.9} />
        ) : (
          <rect className="screen" x={x + 0.5} y={thing.id === "old" ? 1.8 : 0.5} width={thing.w - 1} height={thing.h - (thing.id === "old" ? 4 : 1)} rx={thing.id === "old" ? 0.1 : 0.8} />
        )}
      </g>
      </svg>
      <path className="pocket-cloth" d={outline(p)} />
      <rect className="pocket-ghost" x={x} y={top} width={thing.w} height={thing.h} rx={thing.id === "passport" ? 0.4 : 1.2} />
      <path className="pocket-stitch" d={outline(p)} />
    </svg>
  );
}

export default function Pockets() {
  const [thing, setThing] = useState(things[0]);
  const [picked, setPicked] = useState(women.find((p) => p[0] === "Levi's")!);
  // Each brand has one narrow and one straight cut for women and for men, so every pocket has an opposite number.
  const match = (list: Pocket[]) => list.find((p) => p[0] === picked[0] && p[9] === picked[9])!;
  const pair = [match(women), match(men)];
  const verdict = (p: Pocket) => {
    const spare = p[3] - thing.h;
    const whose = p[2] === "w" ? "The women's pocket" : "The men's pocket";
    return spare < 0
      ? `${whose} leaves the top ${(-spare).toFixed(1)} cm of ${thing.noun} outside.`
      : `${whose} covers ${thing.noun} with ${spare.toFixed(1)} cm to spare.`;
  };

  const wall = (title: string, list: Pocket[]) => (
    <div className="pocket-wall">
      <p>
        <strong>{title}</strong> are {average(list)} cm deep on average, and {thing.noun} sticks out of{" "}
        <strong>{shallow(list, thing) === 0 ? "none" : shallow(list, thing)}</strong> of these {list.length}.
      </p>
      <div>
        {list.map((p) => (
          <button
            key={p.join()}
            type="button"
            className={`${p[3] < thing.h ? "out" : ""} ${p === picked ? "on" : ""}`}
            aria-pressed={p === picked}
            aria-label={`${p[0]} ${p[1]}, ${p[3]} cm deep`}
            onPointerEnter={(e) => e.pointerType === "mouse" && setPicked(p)}
            onClick={() => setPicked(p)}
          >
            <Drawing p={p} thing={thing} room={Math.max(...list.map((q) => q[3])) + 2} />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <Poster
      theme="denim"
      title="Most women's jeans leave a phone sticking out of a pocket that would swallow it whole in the men's section"
      intro={
        <>
          <p>
            Two journalists took a measuring tape to shops in three American cities and measured the front pockets of 80 pairs of jeans.
            Every pair came from one of 20 popular brands, and every pair had the same 32 inch waist.
          </p>
          <p>
            A pocket is a small thing, but it shows how inequality can hide in ordinary design. The same brands charge women and men about
            the same price for jeans, and then give women far less room to carry what they need.
          </p>
        </>
      }
      howTo="Every pocket is drawn to the same scale from its real measurements, and the object stands on its deepest point. It counts as sticking out when it is taller than the pocket is deep. The curve between the measured points is an estimate. The jeans were measured in 2018, so newer cuts may differ."
      sources={[
        { label: "The Pudding, measured by Jan Diehm and Amber Thomas", href: "https://pudding.cool/2018/08/pockets/" },
        { label: "Apple's published phone sizes", href: "https://support.apple.com/en-us/148591" },
      ]}
      issue={{ label: "gender equality", href: "https://www.un.org/en/global-issues/gender-equality" }}
      table={{
        caption: "Depth of the front pocket at its deepest point",
        head: ["Brand", "Style", "Sold to", "Depth in cm"],
        rows: pockets.map((p) => [p[0], p[1], p[2] === "w" ? "Women" : "Men", p[3]]),
      }}
    >
      <div className="poster-choice" role="group" aria-label="Choose what goes in the pocket">
        <span>Try to carry</span>
        {things.map((t) => (
          <button key={t.id} type="button" aria-pressed={t === thing} onClick={() => setThing(t)}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="pocket-layout poster-art">
        <div className="pocket-big">
          <strong>
            {picked[0]}, {picked[9]} cut
          </strong>
          <div>
            {pair.map((p) => (
              <figure key={p[2]}>
                <Drawing p={p} thing={thing} room={29} />
                <figcaption>
                  <b>{p[2] === "w" ? "Women's" : "Men's"}</b>
                  {p[1]}
                </figcaption>
              </figure>
            ))}
          </div>
          <p aria-live="polite">{pair.map(verdict).join(" ")}</p>
        </div>
        <div>
          {wall("Women's pockets", women)}
          {wall("Men's pockets", men)}
        </div>
      </div>
    </Poster>
  );
}
