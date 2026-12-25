"use client";

import { useState } from "react";
import ChartFrame, { Seg } from "@/components/case-study/ChartFrame";
import SqlCode from "./SqlCode";
import { customerColor, customers, orders, shortDate } from "@/data/sql-windows";

type Mode = "group" | "window";

const totals = Object.fromEntries(customers.map((c) => [c, orders.filter((o) => o.customer === c).reduce((s, o) => s + o.amount, 0)]));
const counts = Object.fromEntries(customers.map((c) => [c, orders.filter((o) => o.customer === c).length]));
// Output order of the window query: by customer, then date.
const windowRows = customers.flatMap((c) => orders.filter((o) => o.customer === c));

const sql: Record<Mode, string> = {
  group: `SELECT customer,
       ⟦SUM(amount) AS customer_total⟧
FROM orders
⟦GROUP BY customer⟧;`,
  window: `SELECT order_id, customer, order_date, amount,
  ⟦SUM(amount) OVER (PARTITION BY customer)⟧
    AS customer_total,
  ROUND(100.0 * amount
    / ⟦SUM(amount) OVER (PARTITION BY customer)⟧, 1)
    AS pct_of_customer
FROM orders;`,
};

export default function GroupVsWindow() {
  const [mode, setMode] = useState<Mode>("window");
  return (
    <ChartFrame
      fig="Figure 1"
      title="GROUP BY squashes each customer into one row, while the window version keeps every order"
      dek="Switch between the two queries. Both work out the same four customer totals. Only the window function lets you keep the order-level detail and use the total in the same row, like the share of the customer's spend that each order makes up."
      controls={
        <Seg
          label="Query"
          value={mode}
          onChange={setMode}
          options={[
            { v: "group", label: "GROUP BY" },
            { v: "window", label: "Window function" },
          ]}
        />
      }
      readout={
        <div className="sw-split">
          <SqlCode code={sql[mode]} label={`${mode === "group" ? "GROUP BY" : "Window function"} query`} />
          <div className="sw-table-wrap">
            <span className="label-mono sw-rowcount">
              {mode === "group" ? "4 rows returned" : "12 rows returned"}
            </span>
            <table className="sw-table">
              <thead>
                {mode === "group" ? (
                  <tr>
                    <th>customer</th>
                    <th className="num">customer_total</th>
                    <th className="num sw-dim">orders folded in</th>
                  </tr>
                ) : (
                  <tr>
                    <th>order_id</th>
                    <th>customer</th>
                    <th>order_date</th>
                    <th className="num">amount</th>
                    <th className="num">customer_total</th>
                    <th className="num">pct_of_customer</th>
                  </tr>
                )}
              </thead>
              <tbody>
                {mode === "group"
                  ? customers.map((c) => (
                      <tr key={c} style={{ ["--part" as string]: customerColor[c] }} className="sw-part-row">
                        <td>{c}</td>
                        <td className="num sw-new">{totals[c]}</td>
                        <td className="num sw-dim">{counts[c]}</td>
                      </tr>
                    ))
                  : windowRows.map((o, i) => (
                      <tr
                        key={o.id}
                        style={{ ["--part" as string]: customerColor[o.customer] }}
                        className={`sw-part-row${i > 0 && windowRows[i - 1].customer !== o.customer ? " is-first" : ""}`}
                      >
                        <td>{o.id}</td>
                        <td>{o.customer}</td>
                        <td>{shortDate(o.date)}</td>
                        <td className="num">{o.amount}</td>
                        <td className="num sw-new">{totals[o.customer]}</td>
                        <td className="num sw-new">{((100 * o.amount) / totals[o.customer]).toFixed(1)}</td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        </div>
      }
      source="Data: a made-up table of 12 orders. The coloured bar on each row marks its partition, and the shaded columns are the ones the query adds."
    />
  );
}
