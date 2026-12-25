"use client";

import { useState } from "react";
import ChartFrame from "@/components/case-study/ChartFrame";
import SqlCode from "./SqlCode";
import { rankAll, reps as startReps } from "@/data/sql-windows";

const sql = `SELECT rep, deals,
       ⟦ROW_NUMBER()⟧ OVER (ORDER BY deals DESC) AS row_number,
       ⟦RANK()⟧       OVER (ORDER BY deals DESC) AS rank,
       ⟦DENSE_RANK()⟧ OVER (ORDER BY deals DESC) AS dense_rank
FROM sales_reps;`;

export default function RankTies() {
  const [list, setList] = useState(startReps);
  const ranked = rankAll(list);
  const top = (k: "rowNumber" | "rank" | "denseRank") => ranked.filter((r) => r[k] <= 3);
  const nudge = (name: string, d: number) =>
    setList((l) => l.map((r) => (r.name === name ? { ...r, deals: Math.max(0, Math.min(99, r.deals + d)) } : r)));
  const changed = list.some((r, i) => r.deals !== startReps[i].deals);

  const tops = [
    { k: "rowNumber" as const, label: "ROW_NUMBER" },
    { k: "rank" as const, label: "RANK" },
    { k: "denseRank" as const, label: "DENSE_RANK" },
  ];

  return (
    <ChartFrame
      fig="Figure 3"
      title="Ask each function for the top three reps and you get three different answers"
      dek="Eight sales reps and the deals they closed this quarter. Use the minus and plus buttons to create or break ties, and watch how each function numbers the rows and how many people end up in the top three."
      readout={
        <>
          <div className="sw-tops">
            {tops.map((t) => {
              const people = top(t.k);
              return (
                <div key={t.k} className="sw-top">
                  <span className="label-mono">{t.label} &lt;= 3</span>
                  <strong>
                    {people.length} {people.length === 1 ? "person" : "people"}
                  </strong>
                  <span className="sw-top-names">{people.map((p) => p.name).join(", ")}</span>
                </div>
              );
            })}
          </div>
          <div className="sw-split">
            <SqlCode code={sql} label="Ranking query" />
            <div className="sw-table-wrap">
              <table className="sw-table sw-rank">
                <thead>
                  <tr>
                    <th>rep</th>
                    <th className="num">deals</th>
                    <th className="num">row_number</th>
                    <th className="num">rank</th>
                    <th className="num">dense_rank</th>
                  </tr>
                </thead>
                <tbody>
                  {ranked.map((r) => (
                    <tr key={r.name} className={r.tied ? "is-tied" : ""}>
                      <td>{r.name}</td>
                      <td className="num">
                        <span className="sw-stepper">
                          <button type="button" onClick={() => nudge(r.name, -1)} aria-label={`One fewer deal for ${r.name}`}>
                            −
                          </button>
                          <b>{r.deals}</b>
                          <button type="button" onClick={() => nudge(r.name, 1)} aria-label={`One more deal for ${r.name}`}>
                            +
                          </button>
                        </span>
                      </td>
                      <td className={`num${r.rowNumber <= 3 ? " sw-in" : ""}`}>{r.rowNumber}</td>
                      <td className={`num${r.rank <= 3 ? " sw-in" : ""}`}>{r.rank}</td>
                      <td className={`num${r.denseRank <= 3 ? " sw-in" : ""}`}>{r.denseRank}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="sw-table-foot">
                <span className="sw-legend-chip is-tied">Tied rows</span>
                <span className="sw-legend-chip is-in">Inside the top three</span>
                {changed && (
                  <button type="button" className="text-link sw-reset" onClick={() => setList(startReps)}>
                    Reset the numbers
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      }
      source="Data: made-up deal counts. ROW_NUMBER breaks ties here by name only because the table is displayed that way. In a real query the order of tied rows is not guaranteed unless you add a second ORDER BY column."
    />
  );
}
