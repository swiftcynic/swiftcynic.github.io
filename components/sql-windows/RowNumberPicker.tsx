"use client";

import { useState } from "react";
import ChartFrame, { Seg } from "@/components/case-study/ChartFrame";
import SqlCode from "./SqlCode";
import { customerColor, rowNumbers, shortDate, type RnOrder } from "@/data/sql-windows";

type Part = "customer" | "none";

const answers: Record<Part, Record<RnOrder, string>> = {
  customer: {
    date: "Each customer's most recent order. This is the classic way to get the latest record per key, and the same trick removes duplicates when a table has several copies of one row.",
    amount: "Each customer's biggest order. Look at Ben, though. Two of his orders are both $54, so which one gets number 1 is down to chance unless you add a tiebreaker.",
  },
  none: {
    date: "The single most recent order in the whole table. With no partition there is just one window, so only one row can be number 1.",
    amount: "The single biggest order overall. Without PARTITION BY the numbering runs straight through all 12 rows.",
  },
};

export default function RowNumberPicker() {
  const [part, setPart] = useState<Part>("customer");
  const [by, setBy] = useState<RnOrder>("date");
  const [onlyFirst, setOnlyFirst] = useState(false);
  const rows = rowNumbers(part === "customer", by);
  const shown = onlyFirst ? rows.filter((r) => r.rn === 1) : rows;
  const orderCol = by === "date" ? "order_date" : "amount";

  const inner = [
    "SELECT order_id, customer, order_date, amount,",
    "       ROW_NUMBER() OVER (",
    ...(part === "customer" ? ["         ⟦PARTITION BY customer⟧"] : []),
    `         ORDER BY ⟦${orderCol} DESC⟧`,
    "       ) AS rn",
    "FROM orders",
  ];
  const sql = onlyFirst
    ? ["WITH numbered AS (", ...inner.map((l) => "  " + l), ")", "SELECT * FROM numbered", "⟦WHERE rn = 1⟧;"].join("\n")
    : inner.join("\n") + ";";

  return (
    <ChartFrame
      fig="Figure 2"
      title="ROW_NUMBER counts 1, 2, 3 inside each partition, and keeping only row 1 gives you one row per group"
      dek="Change how the rows are split and sorted, then tick the box to keep only the first row of each partition. The sentence under the controls says what question the query is answering."
      controls={
        <>
          <Seg
            label="Partition"
            value={part}
            onChange={setPart}
            options={[
              { v: "customer", label: "PARTITION BY customer" },
              { v: "none", label: "No partition" },
            ]}
          />
          <Seg
            label="Order"
            value={by}
            onChange={setBy}
            options={[
              { v: "date", label: "Newest first" },
              { v: "amount", label: "Biggest first" },
            ]}
          />
          <label className="cs-check">
            <input type="checkbox" checked={onlyFirst} onChange={(e) => setOnlyFirst(e.target.checked)} />
            Keep only rn = 1
          </label>
        </>
      }
      readout={
        <>
          <p className="sw-answer">
            <span className="label-mono">This query answers</span>
            {answers[part][by]}
          </p>
          <div className="sw-split">
            <SqlCode code={sql} label="ROW_NUMBER query" />
            <div className="sw-table-wrap">
              <span className="label-mono sw-rowcount">
                {shown.length} {shown.length === 1 ? "row" : "rows"} returned
              </span>
              <table className="sw-table">
                <thead>
                  <tr>
                    <th>order_id</th>
                    <th>customer</th>
                    <th>order_date</th>
                    <th className="num">amount</th>
                    <th className="num">rn</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((r, i) => (
                    <tr
                      key={r.id}
                      style={{ ["--part" as string]: part === "customer" ? customerColor[r.customer] : "var(--ink)" }}
                      className={`sw-part-row${r.rn === 1 ? " is-pick" : ""}${part === "customer" && i > 0 && shown[i - 1].customer !== r.customer ? " is-first" : ""}`}
                    >
                      <td>{r.id}</td>
                      <td>{r.customer}</td>
                      <td className={by === "date" ? "sw-key" : ""}>{shortDate(r.date)}</td>
                      <td className={`num${by === "amount" ? " sw-key" : ""}`}>
                        {r.amount}
                        {by === "amount" && r.tie && part === "customer" && <span className="sw-tie" title="Tied value">tie</span>}
                      </td>
                      <td className="num sw-new">{r.rn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      }
      source="Data: the same 12 made-up orders as Figure 1. Rows with rn = 1 are highlighted. The WITH wrapper is needed because WHERE runs before window functions are calculated, so WHERE can't see rn directly."
    />
  );
}
