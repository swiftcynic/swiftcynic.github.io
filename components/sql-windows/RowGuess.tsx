"use client";

import { useState } from "react";
import RollText from "@/components/RollText";

// "Make a guess first": the reader commits to a row count before the first figure shows it.
export default function RowGuess() {
  const total = 12;
  const answer = 12;
  const [guess, setGuess] = useState(4);
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="cs-guess">
      <span className="label-mono cs-guess-label">Before you read on, make a guess</span>
      <p className="cs-guess-q">
        A table holds 12 orders from 4 customers. You run <code className="sw-inline">SUM(amount) OVER (PARTITION BY customer)</code> on it. How
        many rows do you get back?
      </p>
      <div className="cs-guess-track">
        <div className="cs-guess-bar" aria-hidden="true">
          <div className="cs-guess-fill" style={{ width: `${(guess / total) * 100}%` }} />
          {revealed && <div className="cs-guess-answer" style={{ left: `${(answer / total) * 100}%` }} />}
        </div>
        <input
          type="range"
          min={1}
          max={total}
          step={1}
          value={guess}
          disabled={revealed}
          onChange={(e) => setGuess(Number(e.target.value))}
          aria-label="Your guess, rows returned"
        />
        <div className="cs-guess-scale label-mono" aria-hidden="true">
          <span>1</span>
          <span>6</span>
          <span>12</span>
        </div>
      </div>
      <div className="cs-guess-row">
        <span className="cs-guess-value">
          Your guess{" "}
          <strong>
            {guess} {guess === 1 ? "row" : "rows"}
          </strong>
        </span>
        {!revealed ? (
          <button type="button" className="btn btn-primary" onClick={() => setRevealed(true)}>
            <RollText>Reveal the answer</RollText>
          </button>
        ) : (
          <button type="button" className="btn btn-dark" onClick={() => setRevealed(false)}>
            Guess again
          </button>
        )}
      </div>
      {revealed && (
        <p className="cs-guess-result" role="status">
          <strong className="cs-guess-big">All 12 rows</strong>
          {guess === answer ? "Spot on. " : guess === 4 ? "Four is what GROUP BY would give you. " : ""}
          A window function never removes a row. It works out the customer&apos;s total and writes it next to every one of their orders, so you
          still have all 12 orders and each one now knows the total for its customer. Figure 1 shows the two side by side.
        </p>
      )}
    </div>
  );
}
