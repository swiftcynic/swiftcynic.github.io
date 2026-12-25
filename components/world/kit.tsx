"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Drawings are laid out in real pixels from the width they get, so text stays readable on a phone.
export function useWidth<T extends HTMLElement>(initial: number) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watcher = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    watcher.observe(el);
    return () => watcher.disconnect();
  }, []);
  return { ref, width };
}

export type Source = { label: string; href: string };

export function Poster({
  theme,
  title,
  intro,
  children,
  howTo,
  sources,
  issue,
  table,
}: {
  theme: string;
  title: string;
  intro: ReactNode;
  children: ReactNode;
  howTo: ReactNode;
  sources: Source[];
  issue: Source;
  table: { caption: string; head: string[]; rows: (string | number)[][] };
}) {
  return (
    <article className={`poster poster-${theme}`}>
      <header className="poster-head">
        <h3>{title}</h3>
        <div className="poster-intro">{intro}</div>
      </header>
      {children}
      <footer className="poster-foot">
        <p>{howTo}</p>
        <p>
          The data comes from{" "}
          {sources.map((s, i) => (
            <span key={s.href}>
              {i > 0 && (i === sources.length - 1 ? " and " : ", ")}
              <a href={s.href} target="_blank" rel="noreferrer">
                {s.label}
              </a>
            </span>
          ))}
          . You can read more about{" "}
          <a href={issue.href} target="_blank" rel="noreferrer">
            {issue.label}
          </a>{" "}
          from the United Nations.
        </p>
        <details>
          <summary>See the numbers in a table</summary>
          <div className="poster-table">
            <table>
              <caption>{table.caption}</caption>
              <thead>
                <tr>
                  {table.head.map((h) => (
                    <th key={h} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((r, i) => (
                  <tr key={i}>
                    {r.map((c, j) => (
                      <td key={j}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </footer>
    </article>
  );
}

export const whole = (n: number) => n.toLocaleString("en-US");
