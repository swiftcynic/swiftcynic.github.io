"use client";

import { useState, type PointerEvent } from "react";
import { centenarians, centenariansFrom as FROM } from "@/data/world/small";
import { Poster, useWidth, whole } from "./kit";

const CUP = 2000; // people for each cup
const PLATED = 2016; // the first year of silver-plated cups
const LAST = FROM + centenarians.length - 1;
const total = (year: number) => centenarians[year - FROM][0] + centenarians[year - FROM][1];

// A shallow sakazuki on its foot, drawn upwards from its base at y = 0.
function cup(w: number, h: number) {
  return `M${w * 0.33} 0L${w * 0.67} 0L${w * 0.63} ${-h * 0.25}C${w * 0.86} ${-h * 0.32} ${w * 0.97} ${-h * 0.62} ${w} ${-h * 0.92}L0 ${-h * 0.92}C${w * 0.03} ${-h * 0.62} ${w * 0.14} ${-h * 0.32} ${w * 0.37} ${-h * 0.25}Z`;
}

export default function SakeCups() {
  const { ref, width } = useWidth<HTMLDivElement>(1200);
  const [year, setYear] = useState(LAST);
  const small = width < 700;
  const every = small ? 4 : width < 1000 ? 2 : 1;
  const years = centenarians.map((_, i) => FROM + i).filter((y) => (LAST - y) % every === 0);
  const height = small ? 430 : 560;
  const floor = height - 40;
  const unit = (floor - 24) / (total(LAST) / CUP);
  const slot = width / years.length;
  const w = Math.min(slot - 3, 26);
  const [women, men] = centenarians[year - FROM];

  function find(e: PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const i = Math.floor((e.clientX - box.left) / slot);
    if (years[i]) setYear(years[i]);
  }

  return (
    <Poster
      theme="counter"
      title="Japan gives a silver sake cup to people who turn 100, and so many now do that the cups are only plated"
      intro={
        <>
          <p>
            The tradition began in 1963, when the whole country had 153 people aged 100 or over. There were 107,677 of them in September
            2026, and 88 percent were women.
          </p>
          <p>
            The government made the cup smaller in 2009, and in 2016 it swapped solid silver for silver plate to halve the cost. Living
            longer is good news, but almost every country will soon have to decide how to pay for it and who will provide the care.
          </p>
        </>
      }
      howTo={`Each cup stands for ${whole(CUP)} living people aged 100 or over, and the top cup of a stack is cut off when it is not a full ${whole(CUP)}. It does not count cups handed out, because people receive theirs once, in the year they reach 100. ${every > 1 ? `Your screen shows every ${every === 2 ? "second" : "fourth"} year.` : ""}`}
      sources={[
        { label: "Japan's Ministry of Health, Labour and Welfare", href: "https://www.mhlw.go.jp/content/12304250/001752502.pdf" },
        { label: "The Japan Times on the cheaper cups", href: "https://japantimes.co.jp/news/2016/09/17/national/social-issues/number-japanese-centenarians-rises-silver-sake-cup-gifts-get-cheaper" },
      ]}
      issue={{ label: "ageing", href: "https://www.un.org/en/global-issues/ageing" }}
      table={{
        caption: "People aged 100 or over in Japan",
        head: ["Year", "Women", "Men", "Total"],
        rows: centenarians.map(([f, m], i) => [FROM + i, whole(f), whole(m), whole(f + m)]).reverse(),
      }}
    >
      <ul className="poster-key">
        <li><i className="solid" />Solid silver cups</li>
        <li><i className="hollow" />Silver-plated cups from {PLATED}</li>
      </ul>
      <div ref={ref} className="poster-art cups">
        <p className="cups-readout" aria-live="polite">
          <span>In {year} Japan had</span>
          <strong>{whole(women + men)}</strong>
          <span>
            people aged 100 or over, and {whole(women)} of them were women
          </span>
        </p>
        <svg
          width={width}
          height={height}
          role="img"
          aria-label="Stacks of sake cups for each year since 1963. The stacks are barely one cup high until the late 1980s and reach 54 cups in 2026."
          onPointerMove={find}
          onPointerDown={find}
        >
          <defs>
            {years.map((y, i) => (
              <clipPath key={y} id={`cups-${y}`}>
                <rect x={i * slot} y={floor - (total(y) / CUP) * unit} width={slot} height={(total(y) / CUP) * unit + 1} />
              </clipPath>
            ))}
          </defs>
          {years.map((y, i) => (
            <g key={y} className={`stack ${y >= PLATED ? "plated" : ""} ${y === year ? "on" : ""}`}>
              <rect className="hit" x={i * slot} y={0} width={slot} height={height} />
              <g clipPath={`url(#cups-${y})`}>
                {Array.from({ length: Math.ceil(total(y) / CUP) }, (_, c) => (
                  <path
                    key={c}
                    d={cup(w, unit)}
                    transform={`translate(${(i * slot + (slot - w) / 2 + Math.sin(c * 2.3 + y) * 0.9).toFixed(2)} ${(floor - c * unit).toFixed(2)})`}
                  />
                ))}
              </g>
            </g>
          ))}
          {every === 1 && (
            <g className="cup-notes">
              <path d={`M${(1998.5 - FROM) * slot} ${floor - 52}V${floor - 130}`} />
              <text x={(1998.5 - FROM) * slot - 8} y={floor - 122} textAnchor="end">
                In 1998 the number passed 10,000 for the first time
              </text>
              <path d={`M${(PLATED + 0.5 - FROM) * slot} ${floor - (total(PLATED) / CUP) * unit - 6}V${floor - (total(PLATED) / CUP) * unit - 56}`} />
              <text x={(PLATED + 0.5 - FROM) * slot - 8} y={floor - (total(PLATED) / CUP) * unit - 48} textAnchor="end">
                In 2016 the government stopped giving solid silver
              </text>
            </g>
          )}
          <line className="table-top" x1={0} x2={width} y1={floor + 2} y2={floor + 2} />
          {years.map((y, i) =>
            (small ? (LAST - y) % 16 === 0 : y % 10 === 0 || y === FROM || y === LAST) ? (
              <text key={y} x={Math.min(Math.max(i * slot + slot / 2, 17), width - 17)} y={floor + 26} textAnchor="middle">
                {y}
              </text>
            ) : null,
          )}
        </svg>
      </div>
    </Poster>
  );
}
