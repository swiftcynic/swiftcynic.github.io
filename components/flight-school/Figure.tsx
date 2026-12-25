import type { ReactNode } from "react";

// Same anatomy as case-study/ChartFrame (head, control bar, body, source, data table), but the body is free-form
// so SVG diagrams can size themselves instead of sitting in a fixed-height canvas box.
type Props = {
  fig: string;
  title: string;
  dek?: ReactNode;
  controls?: ReactNode;
  legend?: ReactNode;
  children: ReactNode;
  source: ReactNode;
  table?: { head: string[]; rows: (string | number)[][] };
  className?: string;
};

export default function Figure({ fig, title, dek, controls, legend, children, source, table, className }: Props) {
  return (
    <figure className={`cs-figure fs-figure${className ? ` ${className}` : ""}`}>
      <figcaption className="cs-figure-head">
        <span className="label-mono cs-fig-num">{fig}</span>
        <h3 className="cs-figure-title">{title}</h3>
        {dek && <p className="cs-figure-dek">{dek}</p>}
      </figcaption>
      {(controls || legend) && (
        <div className="cs-figure-bar">
          {controls && <div className="cs-controls">{controls}</div>}
          {legend && <div className="cs-legend">{legend}</div>}
        </div>
      )}
      {children}
      <div className="cs-figure-foot">
        <span className="cs-source">{source}</span>
        {table && (
          <details className="cs-data">
            <summary>Show the data</summary>
            <div className="cs-table-wrap">
              <table>
                <thead>
                  <tr>
                    {table.head.map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map((r, i) => (
                    <tr key={i}>
                      {r.map((c, j) => (
                        <td key={j}>{c}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        )}
      </div>
    </figure>
  );
}

/** Pointer-drag helper for SVG: converts client coordinates into the SVG's viewBox space. */
export function svgPoint(svg: SVGSVGElement, clientX: number, clientY: number) {
  const pt = svg.createSVGPoint();
  pt.x = clientX;
  pt.y = clientY;
  const m = svg.getScreenCTM();
  if (!m) return { x: 0, y: 0 };
  const p = pt.matrixTransform(m.inverse());
  return { x: p.x, y: p.y };
}

/**
 * Rounds to 2 decimals. Use for every computed SVG coordinate: Node and the browser can disagree in the
 * last digit of Math.sin / cos / log / pow, which makes server HTML and client props differ (hydration warning).
 */
export const r2 = (v: number) => Math.round(v * 100) / 100;

/** Small seeded PRNG so "simulated" illustrations render identically on server and client. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
