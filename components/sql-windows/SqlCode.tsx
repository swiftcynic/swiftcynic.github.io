import type { ReactNode } from "react";

// A tiny SQL highlighter for the post. Text wrapped in ⟦ ⟧ is the part a figure's
// controls just changed, and is marked so the reader's eye goes straight to it.
const FUNCS = /^(ROW_NUMBER|DENSE_RANK|RANK|LAG|LEAD|SUM|AVG|COUNT|ROUND|NULLIF|EXTRACT|COALESCE)$/;
const KEYWORDS =
  /^(SELECT|FROM|WHERE|GROUP|ORDER|PARTITION|BY|OVER|AS|DESC|ASC|ROWS|RANGE|BETWEEN|PRECEDING|FOLLOWING|CURRENT|ROW|UNBOUNDED|AND|QUALIFY|WITH|ON|JOIN|YEAR)$/;
const TOKEN = /(--[^\n]*)|('[^']*')|(\b\d+(?:\.\d+)?\b)|(\b[A-Z_]+\b)/g;

function paint(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let k = 0;
  for (const m of text.matchAll(TOKEN)) {
    const i = m.index ?? 0;
    if (i > last) out.push(text.slice(last, i));
    const [tok, comment, str, num, word] = m;
    let cls = "";
    if (comment) cls = "sw-c";
    else if (str || num) cls = "sw-n";
    else if (word && FUNCS.test(word)) cls = "sw-f";
    else if (word && KEYWORDS.test(word)) cls = "sw-k";
    out.push(cls ? <span key={`${keyBase}-${k++}`} className={cls}>{tok}</span> : tok);
    last = i + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export default function SqlCode({ code, label, compact = false }: { code: string; label?: string; compact?: boolean }) {
  const parts = code.split(/⟦|⟧/);
  return (
    <pre className={`sw-sql${compact ? " is-compact" : ""}`} aria-label={label ?? "SQL query"}>
      <code>
        {parts.map((p, i) =>
          i % 2 === 1 ? (
            <mark key={i} className="sw-changed">
              {paint(p, `m${i}`)}
            </mark>
          ) : (
            paint(p, `p${i}`)
          ),
        )}
      </code>
    </pre>
  );
}
