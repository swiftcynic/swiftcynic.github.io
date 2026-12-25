"use client";

import { useState } from "react";
import RollText from "@/components/RollText";

// "Make a guess first" interaction: the reader commits to a number before the answer is shown.
export default function GuessReveal() {
  const [guess, setGuess] = useState(20);
  const [revealed, setRevealed] = useState(false);
  const answer = 50.4;
  const diff = Math.round((answer - guess) * 10) / 10;

  return (
    <div className="cs-guess">
      <span className="label-mono cs-guess-label">Before you read on, make a guess</span>
      <p className="cs-guess-q">
        Roy was a capable, average drill operator on piece rates. In what share of his piecework hours did his output fail to earn even the
        guaranteed base rate of 85 cents?
      </p>
      <div className="cs-guess-track">
        <div className="cs-guess-bar" aria-hidden="true">
          <div className="cs-guess-fill" style={{ width: `${guess}%` }} />
          {revealed && <div className="cs-guess-answer" style={{ left: `${answer}%` }} />}
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={guess}
          disabled={revealed}
          onChange={(e) => setGuess(Number(e.target.value))}
          aria-label="Your guess, percent of hours"
        />
        <div className="cs-guess-scale label-mono" aria-hidden="true">
          <span>0%</span>
          <span>50%</span>
          <span>100%</span>
        </div>
      </div>
      <div className="cs-guess-row">
        <span className="cs-guess-value">
          Your guess <strong>{guess}%</strong>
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
          <strong className="cs-guess-big">50.4%</strong>
          {Math.abs(diff) < 5
            ? "You were close. "
            : diff > 0
              ? `${diff} points higher than your guess. `
              : `${Math.abs(diff)} points lower than your guess. `}
          Half of all his piecework hours sat below the base rate, yet the other half clustered in a single 10-cent band just under the
          group's ceiling. Almost nothing landed in between. That gap is the whole story.
        </p>
      )}
    </div>
  );
}
