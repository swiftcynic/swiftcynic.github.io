"use client";

import { useEffect, useRef, useState } from "react";
import ChartFrame from "./ChartFrame";
import { tenure } from "@/data/piece-rates";

const PER = 5; // employees per square
const COLORS = ["#c4ccd6", "#7fb5e4", "#4693d5", "#1f6fb5", "#0b4a80"];
const total = tenure.reduce((s, t) => s + t.n, 0);
const eligible = tenure.filter((t) => t.guaranteed).reduce((s, t) => s + t.n, 0);

export default function TenureWaffle() {
  const [active, setActive] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && (setShown(true), io.disconnect()), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cells: number[] = [];
  tenure.forEach((t, g) => {
    for (let k = 0; k < Math.round(t.n / PER); k++) cells.push(g);
  });

  return (
    <ChartFrame
      fig="FIG. 08 · LINCOLN'S WORKFORCE, 1975"
      title="Four in five employees were covered by the no-layoff guarantee"
      dek={
        <>
          Each square is about {PER} of Lincoln&apos;s {total.toLocaleString()} employees, coloured by years of service. Grey squares had under
          two years and weren&apos;t yet guaranteed 30 hours a week. Hover a group to isolate it.
        </>
      }
      source={<>Source: Fast &amp; Berg (1975), Exhibit 5B (exact counts). Guarantee terms: pp. 6–7.</>}
      table={{ head: ["Years of service", "Employees", "Guaranteed"], rows: tenure.map((t) => [t.label, t.n, t.guaranteed ? "Yes" : "Not yet"]) }}
      readout={
        <div className="cs-waffle-wrap" ref={ref}>
          <div className={`cs-waffle ${shown ? "is-shown" : ""}`} role="img" aria-label={`Waffle chart: ${eligible} of ${total} employees had two or more years of service`}>
            {cells.map((g, i) => (
              <span
                key={i}
                className={`cs-cell ${active !== null && active !== g ? "is-dim" : ""}`}
                style={{ background: COLORS[g], transitionDelay: shown ? `${Math.min(i * 2, 900)}ms` : "0ms" }}
                onMouseEnter={() => setActive(g)}
                onMouseLeave={() => setActive(null)}
                title={`${tenure[g].label}: ${tenure[g].n} employees`}
              />
            ))}
          </div>
          <ul className="cs-waffle-legend">
            {tenure.map((t, g) => (
              <li
                key={t.label}
                className={active !== null && active !== g ? "is-dim" : ""}
                onMouseEnter={() => setActive(g)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(g)}
                onBlur={() => setActive(null)}
                tabIndex={0}
              >
                <i style={{ background: COLORS[g] }} />
                <span>{t.label}</span>
                <strong>{t.n}</strong>
              </li>
            ))}
            <li className="cs-waffle-total">
              <span>Guaranteed (2+ years)</span>
              <strong className="is-lincoln">{Math.round((eligible / total) * 100)}%</strong>
            </li>
          </ul>
        </div>
      }
    />
  );
}
