import type { CSSProperties } from "react";

// Button label whose letters roll up one after another on hover, each replaced by a copy
// from below. When the pointer leaves they roll back in the opposite order. Styles are under .btn-roll.
export default function RollText({ children }: { children: string }) {
  const letters = Array.from(children);
  return (
    <>
      <span className="sr-only">{children}</span>
      <span className="roll" aria-hidden="true" style={{ "--n": letters.length } as CSSProperties}>
        {letters.map((c, i) => (
          <span key={i} data-letter={c} style={{ "--i": i } as CSSProperties}>
            {c}
          </span>
        ))}
      </span>
    </>
  );
}
