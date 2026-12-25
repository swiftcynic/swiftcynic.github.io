import type { CSSProperties } from "react";

// Button label whose letters roll up one after another on hover, each replaced by a copy
// from below. When the pointer leaves they roll back in the opposite order. Used inside
// the red .btn-primary buttons only; the styles are under .roll in globals.css.
export default function RollText({ children }: { children: string }) {
  const words = children.split(" ");
  let i = 0;
  return (
    <>
      <span className="sr-only">{children}</span>
      <span className="roll" aria-hidden="true" style={{ "--n": Array.from(children).length } as CSSProperties}>
        {words.map((word, w) => {
          const start = i;
          const letters = Array.from(word);
          i += letters.length + 1;
          return (
            <span key={w}>
              {w > 0 && " "}
              <span className="roll-word">
                {letters.map((c, k) => (
                  <span key={k} className="roll-letter" data-letter={c} style={{ "--i": start + k } as CSSProperties}>
                    {c}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </>
  );
}
