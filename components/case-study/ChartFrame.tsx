import type { ReactNode } from "react";

type Props = {
  fig: string;
  title: string;
  dek?: ReactNode;
  controls?: ReactNode;
  legend?: ReactNode;
  children?: ReactNode;
  source: ReactNode;
  table?: { head: string[]; rows: (string | number)[][] };
  height?: number;
  readout?: ReactNode;
  /** HTML x-axis title, for titles with typeset maths that a canvas can't draw. */
  xTitle?: ReactNode;
};

export default function ChartFrame({ fig, title, dek, controls, legend, children, source, table, height = 420, readout, xTitle }: Props) {
  return (
    <figure className="cs-figure">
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
      {readout}
      {children && (
        <div className={`cs-canvas${height > 500 ? " cs-tall" : ""}`} style={{ height }}>
          {children}
        </div>
      )}
      {xTitle && <div className="cs-x-title">{xTitle}</div>}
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

export function Key({ color, label, kind = "box" }: { color: string; label: string; kind?: "box" | "line" | "dot" }) {
  return (
    <span className="cs-key">
      <i className={`cs-key-${kind}`} style={{ background: color }} />
      {label}
    </span>
  );
}

export function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: { v: T; label: ReactNode }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="cs-seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.v} type="button" role="radio" aria-checked={value === o.v} className="cs-seg-btn" onClick={() => onChange(o.v)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
