"use client";

import { useState } from "react";
import { reward, steps } from "@/data/flight-school";
import RollText from "@/components/RollText";

// First logged step where vanilla PPO's smoothed reward rises above -0.95.
const ANSWER = steps[reward.vanilla.findIndex((v) => v > -0.95)];
const k = (n: number) => `${Math.round(n / 1000)}k`;

export default function CrashGuess() {
  const [guess, setGuess] = useState(100_000);
  const [revealed, setRevealed] = useState(false);
  const pct = (n: number) => (n / 500_000) * 100;
  const off = Math.round(Math.abs(ANSWER - guess) / 1000);

  return (
    <div className="cs-guess">
      <span className="label-mono cs-guess-label">Before you read on, make a guess</span>
      <p className="cs-guess-q">
        A freshly initialised PPO agent averages a reward of about <strong>−1</strong>: almost every flight ends in a crash. Out of a 500,000-step
        training run, how many steps does it take before that average climbs past <strong>−0.95</strong>?
      </p>
      <div className="cs-guess-track">
        <div className="cs-guess-bar" aria-hidden="true">
          <div className="cs-guess-fill" style={{ width: `${pct(guess)}%` }} />
          {revealed && <div className="cs-guess-answer" style={{ left: `${pct(ANSWER)}%` }} />}
        </div>
        <input
          type="range"
          min={0}
          max={500_000}
          step={10_000}
          value={guess}
          disabled={revealed}
          onChange={(e) => setGuess(Number(e.target.value))}
          aria-label="Your guess, training steps"
        />
        <div className="cs-guess-scale label-mono" aria-hidden="true">
          <span>0</span>
          <span>250k</span>
          <span>500k</span>
        </div>
      </div>
      <div className="cs-guess-row">
        <span className="cs-guess-value">
          Your guess <strong>{k(guess)} steps</strong>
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
          <strong className="cs-guess-big">{k(ANSWER)}</strong>
          {off <= 30 ? "Spot on. " : ANSWER > guess ? `${off}k steps later than your guess. ` : `${off}k steps sooner than your guess. `}
          For four fifths of its training budget, vanilla PPO was busy learning one lesson: don&apos;t fly into things. The checkpoints barely
          entered the picture.
        </p>
      )}
    </div>
  );
}
