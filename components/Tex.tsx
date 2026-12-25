import type { ReactNode } from "react";
import katex from "katex";

// LaTeX typesetting in Computer Modern. Only import this from server components: the maths is then rendered
// to HTML at build time and no KaTeX JavaScript reaches the browser. Client components take the result as props.

/** One formula. Use String.raw`...` for the source so backslashes survive. */
export function Tex({ children, block = false }: { children: string; block?: boolean }) {
  const html = katex.renderToString(children, { displayMode: block, throwOnError: true, strict: "error" });
  return block ? (
    <span className="tex-block" tabIndex={0} role="group" aria-label="Equation" dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <span className="tex" dangerouslySetInnerHTML={{ __html: html }} />
  );
}

/** A displayed equation, with a second source broken over several lines for phones. */
export function Equation({ wide, narrow }: { wide: string; narrow: string }) {
  return (
    <>
      <span className="tex-wide">
        <Tex block>{wide}</Tex>
      </span>
      <span className="tex-narrow">
        <Tex block>{narrow}</Tex>
      </span>
    </>
  );
}

/** Plain text with inline maths between dollar signs, e.g. tex("Run for $x$ steps"). */
export function tex(text: string): ReactNode {
  return text.split("$").map((part, i) => (i % 2 ? <Tex key={i}>{part}</Tex> : part));
}
