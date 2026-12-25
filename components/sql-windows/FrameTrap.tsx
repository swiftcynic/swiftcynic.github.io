"use client";

import { useState } from "react";
import ChartFrame, { Seg } from "@/components/case-study/ChartFrame";
import SqlCode from "./SqlCode";
import { frameOf, frameSum, sales, shortDate } from "@/data/sql-windows";

type Mode = "range" | "rows";

const sqlFor = (m: Mode) =>
  m === "range"
    ? `SELECT sale_id, sale_date, amount,
       SUM(amount) OVER (
         ORDER BY sale_date
         -- leave the frame out and SQL quietly uses this one
         ⟦RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW⟧
       ) AS running_total
FROM sales;`
    : `SELECT sale_id, sale_date, amount,
       SUM(amount) OVER (
         ORDER BY sale_date, ⟦sale_id⟧
         ⟦ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW⟧
       ) AS running_total
FROM sales;`;

export default function FrameTrap() {
  const [mode, setMode] = useState<Mode>("range");
  const [pick, setPick] = useState(5);
  const inFrame = new Set(frameOf(pick, mode));
  const differs = sales.map((_, i) => frameSum(i, "rows") !== frameSum(i, "range"));

  return (
    <ChartFrame
      fig="Figure 6"
      title="When two sales share a date, the default frame adds them both in at once"
      dek="Click any row to see which rows are inside its window frame. Under the default RANGE frame, every sale on the same date counts as the same position, so they all get the end-of-day total. ROWS steps through them one at a time."
      controls={
        <Seg
          label="Frame"
          value={mode}
          onChange={setMode}
          options={[
            { v: "range", label: "Default (RANGE)" },
            { v: "rows", label: "ROWS" },
          ]}
        />
      }
      readout={
        <div className="sw-split">
          <SqlCode code={sqlFor(mode)} label="Running total with an explicit frame" />
          <div className="sw-table-wrap">
            <span className="label-mono sw-rowcount">
              Frame for sale {sales[pick].id}: {inFrame.size} rows, total {frameSum(pick, mode)}
            </span>
            <table className="sw-table sw-frame">
              <thead>
                <tr>
                  <th>sale_id</th>
                  <th>sale_date</th>
                  <th className="num">amount</th>
                  <th className="num">running_total</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((s, i) => (
                  <tr
                    key={s.id}
                    className={`${inFrame.has(i) ? "is-in-frame" : ""}${i === pick ? " is-current" : ""}`}
                    onClick={() => setPick(i)}
                    tabIndex={0}
                    onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setPick(i))}
                    aria-selected={i === pick}
                  >
                    <td>{s.id}</td>
                    <td>{shortDate(s.date)}</td>
                    <td className="num">{s.amount}</td>
                    <td className={`num sw-new${differs[i] && mode === "range" ? " sw-warn" : ""}`}>{frameSum(i, mode)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="sw-table-foot">
              <span className="sw-legend-chip is-frame">Inside the frame</span>
              {mode === "range" && <span className="sw-legend-chip is-warn">Differs from ROWS</span>}
            </div>
          </div>
        </div>
      }
      source="Data: eight made-up sales over five days. The default frame applies whenever a window has an ORDER BY but no frame clause, as the SQL standard sets out and as PostgreSQL, DuckDB, SQLite and SQL Server all follow."
    />
  );
}
