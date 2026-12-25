"use client";

import { useState } from "react";
import RollText from "@/components/RollText";

// "Make a guess first": the reader commits to a number before seeing how the final model did.
export default function PestGuess() {
  const total = 24;
  const answer = 14;
  const [guess, setGuess] = useState(18);
  const [revealed, setRevealed] = useState(false);
  const diff = answer - guess;

  return (
    <div className="cs-guess">
      <span className="label-mono cs-guess-label">Before you read on, make a guess</span>
      <p className="cs-guess-q">
        The final model scores 0.62 mAP@50 on validation, which sounds respectable. Out of the first {total} test images, how many does it get
        completely right: every pest found, every label correct?
      </p>
      <div className="cs-guess-track">
        <div className="cs-guess-bar" aria-hidden="true">
          <div className="cs-guess-fill" style={{ width: `${(guess / total) * 100}%` }} />
          {revealed && <div className="cs-guess-answer" style={{ left: `${(answer / total) * 100}%` }} />}
        </div>
        <input
          type="range"
          min={0}
          max={total}
          step={1}
          value={guess}
          disabled={revealed}
          onChange={(e) => setGuess(Number(e.target.value))}
          aria-label="Your guess, images out of 24"
        />
        <div className="cs-guess-scale label-mono" aria-hidden="true">
          <span>0</span>
          <span>12</span>
          <span>24</span>
        </div>
      </div>
      <div className="cs-guess-row">
        <span className="cs-guess-value">
          Your guess{" "}
          <strong>
            {guess} of {total}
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
          <strong className="cs-guess-big">14 of 24</strong>
          {diff === 0 ? "Spot on. " : Math.abs(diff) <= 2 ? "Close. " : diff < 0 ? `${-diff} fewer than you guessed. ` : `${diff} more than you guessed. `}
          Fourteen clean hits. Of the other ten, two were found only partly, six got the wrong label and two got no box at all. The mistakes
          are more interesting than the score, and you can browse every one of them further down.
        </p>
      )}
    </div>
  );
}
