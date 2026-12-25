"use client";

import { useState } from "react";
import { plates } from "@/data/world/small";
import { Poster, useWidth } from "./kit";

// The report gives New York State's plate as $1.26 and 0.6 percent of a day's income, so a day's income is about $211.
// That also reproduces the 186 percent it gives for South Sudan.
const DAY = 392.82 / 1.86;
const share = (price: number) => {
  const pct = (price / DAY) * 100;
  return pct < 10 ? pct.toFixed(1) : String(Math.round(pct));
};
const HOME = 1.26; // the plate in New York State
const money = (n: number) => `$${n.toFixed(2)}`;

// A strip of paper with a torn lower edge.
function paper(x: number, w: number, h: number) {
  const teeth = 4;
  const bite = Math.min(4, h / 2);
  let d = `M${x} 0L${x + w} 0L${x + w} ${h - bite}`;
  for (let i = teeth * 2 - 1; i >= 0; i--) d += `L${(x + (w * i) / (teeth * 2)).toFixed(1)} ${i % 2 ? h : h - bite}`;
  return d + "Z";
}

export default function Receipts() {
  const { ref, width } = useWidth<HTMLDivElement>(800);
  const [picked, setPicked] = useState(0);
  const slot = Math.max(22, width / plates.length);
  const scale = 1.42; // pixels for each dollar
  const height = Math.round(plates[0][1] * scale) + 24;
  const [name, price] = plates[picked];
  const home = name === "New York State";
  // Whole plates that the same money would buy in New York, laid out in the space beside the longest receipt.
  const bought = Math.round(price / HOME);
  const across = width - slot - 16;
  const columns = Math.min(30, Math.floor(across / 12.5));
  const pitch = across / columns;

  return (
    <Poster
      theme="paper"
      title="A plate of beans would cost a New Yorker 393 dollars if it took the same bite out of their pay as it does in South Sudan"
      intro={
        <>
          <p>
            The World Food Programme priced the same humble meal in 36 countries. It is a plate of beans or lentils with whatever staple
            people eat locally. Then it asked what that plate would cost in New York if it used up the same share of a day&apos;s income.
          </p>
          <p>
            Hunger is often less about whether food exists than about who can afford it. The United Nations estimates that 645 million
            people went hungry in 2025, even though the number has been falling.
          </p>
        </>
      }
      howTo="The length of each receipt is the price, on one scale for every country, and each little plate is one meal at the New York price. The prices are from the 2020 edition of the report, and I worked out each share of a day's income from the figures it gives for New York State and South Sudan."
      sources={[
        { label: "the World Food Programme's Cost of a Plate of Food 2020", href: "https://cdn.wfp.org/2020/plate-of-food/" },
        { label: "the 2026 report on food security from the FAO", href: "https://www.fao.org/newsroom/detail/sofi-2026--hunger-not-inevitable--fao-says-as-global-hunger-report-shows-progress/en" },
      ]}
      issue={{ label: "food and hunger", href: "https://www.un.org/en/global-issues/food" }}
      table={{
        caption: "What one plate would cost a New Yorker",
        head: ["Where", "Price", "Share of a day's income"],
        rows: plates.map(([n, p]) => [n, money(p), `about ${share(p)}%`]),
      }}
    >
      <div className="receipt-layout poster-art">
        <div className="receipt-card" aria-live="polite">
          <span className="receipt-shop">{name}</span>
          <span className="receipt-line">
            <span>1 plate of beans</span>
            <span>{money(price)}</span>
          </span>
          <span className="receipt-line">
            <span>A day&apos;s pay in NY</span>
            <span>{money(DAY)}</span>
          </span>
          <span className="receipt-total">
            <span>Share of the day</span>
            <span>{share(price)}%</span>
          </span>
          <p>
            {home
              ? "This is what the plate really costs in New York State, and it is less than a single percent of a day's income."
              : price > DAY
                ? `One plate here takes more than everything a person earns in a day, so ${money(price)} is what it would feel like in New York.`
                : `This plate would feel like ${Math.round(price / HOME)} times the real New York price to somebody living on a New York income.`}
          </p>
          <span className="receipt-code" aria-hidden="true" />
        </div>
        <div className="receipt-rail">
        <div className="receipt-scroll" ref={ref} tabIndex={0} role="group" aria-label="Receipts for 36 countries and New York State">
          <svg width={slot * plates.length} height={height} role="img" aria-label="Receipts hanging from a rail. The one for South Sudan is more than four times as long as the next.">
            {plates.map(([n, p], i) => {
              const h = Math.max(3, p * scale);
              const x = i * slot + 2;
              const w = slot - 4;
              const inside = h > 300;
              return (
                <g
                  key={n}
                  className={`receipt ${i === picked ? "on" : ""} ${n === "New York State" ? "home" : ""}`}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setPicked(i)}
                  onClick={() => setPicked(i)}
                >
                  <rect className="hit" x={i * slot} y={0} width={slot} height={height} />
                  <path className="strip" transform="translate(0 14)" d={paper(x, w, h)} />
                  {Array.from({ length: Math.floor((h - (inside ? 100 : 12)) / 14) }, (_, k) => (
                    <line
                      key={k}
                      className="print"
                      x1={x + 4}
                      x2={x + w - 4 - ((k * 7 + i * 3) % 4) * (w / 9)}
                      y1={24 + k * 14}
                      y2={24 + k * 14}
                    />
                  ))}
                  <text className={inside ? "inside" : undefined} transform={`translate(${x + w / 2 - 4} ${inside ? h - 84 : h + 24}) rotate(90)`}>
                    {n}
                  </text>
                </g>
              );
            })}
            <rect className="rail" x={0} y={8} width={slot * plates.length} height={8} />
          </svg>
        </div>
          <div className="receipt-plates">
            <p>
              {home
                ? "This is the one plate that New Yorkers pay for."
                : `In New York, ${money(price)} buys ${bought} ${bought === 1 ? "plate" : "plates"} of the same food.`}
            </p>
            <svg width={across} height={Math.ceil(bought / columns) * pitch} aria-hidden="true">
              {Array.from({ length: bought }, (_, i) => (
                <use key={i} href="#bean-plate" x={(i % columns) * pitch} y={Math.floor(i / columns) * pitch} width={pitch - 3} height={pitch - 3} />
              ))}
              <symbol id="bean-plate" viewBox="0 0 24 24">
                <circle className="bean-dish" cx={12} cy={12} r={11.5} />
                <circle className="bean-rim" cx={12} cy={12} r={7.5} />
                <path className="bean-stew" d="M8 10.500a2 1.400 30 1 1 3 1.500 2 1.400 30 1 1-3-1.500ZM12.500 9a2 1.400-20 1 1 3.500 1 2 1.400-20 1 1-3.500-1ZM10 15a2 1.400 0 1 1 4 .200 2 1.400 0 1 1-4-.200Z" />
              </symbol>
            </svg>
          </div>
        </div>
      </div>
      {slot * plates.length > width + 1 && <p className="receipt-hint">Swipe or scroll along the rail to reach New York at the far end.</p>}
    </Poster>
  );
}
