"use client";

import dynamic from "next/dynamic";
import { useRef, useState, type KeyboardEvent } from "react";
import CherryTree from "./CherryTree";
import "./world.css";

// Only the first story ships with the page. The others load when somebody opens them.
const loading = () => <div className="poster poster-loading" />;
const Pockets = dynamic(() => import("./Pockets"), { loading });
const Receipts = dynamic(() => import("./Receipts"), { loading });
const Dandelions = dynamic(() => import("./Dandelions"), { loading });
const SakeCups = dynamic(() => import("./SakeCups"), { loading });

const stories = [
  { issue: "Climate change", hint: "in cherry blossoms", View: CherryTree, icon: "M12 12C8 9 9 4 12 3c3 1 4 6 0 9Zm0 0c1.6-4.700 6.500-5.500 8.600-3.200.1 3.200-4.200 5.200-8.600 3.200Zm0 0c5 .100 7.200 4.500 5.300 7.200-3.100.900-6.200-2.900-5.300-7.200Zm0 0c1.500 4.700-1.500 8.500-4.600 7.700C5.100 17.300 7 12.800 12 12Zm0 0C7.700 14.300 3.300 12.200 3.400 9 5.300 6.400 10.300 7.300 12 12Z" },
  { issue: "Gender equality", hint: "in jeans pockets", View: Pockets, icon: "M4 4h16v10c0 4-4 6-8 7-4-1-8-3-8-7V4Zm0 4h16M7 11v3m10-3v3" },
  { issue: "Food", hint: "in restaurant receipts", View: Receipts, icon: "M6 3h12v18l-2-1.500-2 1.500-2-1.500-2 1.500-2-1.500L6 21V3Zm3 5h6m-6 4h6m-6 4h3" },
  { issue: "Disarmament", hint: "in dandelion seeds", View: Dandelions, icon: "M12 10v11M12 10V3m0 7L7 5m5 5 5-5m-5 5H5m7 0h7m-7 0-5 4m5-4 5 4M12 3h.01M7 5h.01M17 5h.01M5 10h.01M19 10h.01M7 14h.01M17 14h.01" },
  { issue: "Ageing", hint: "in sake cups", View: SakeCups, icon: "M3 7h18c-.500 5-3.500 8-7 8.500l1 4.500H9l1-4.500C6.500 15 3.500 12 3 7Z" },
];

export default function WorldStories() {
  const [open, setOpen] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const { View } = stories[open];
  const next = (open + 1) % stories.length;

  function onKey(e: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const to = (open + step + stories.length) % stories.length;
    setOpen(to);
    tabs.current[to]?.focus();
  }

  return (
    <section id="world" className="band band-navy on-dark">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">World problems</span>
            <h2 className="t-heading-lg">Big problems explained with small and unexpected things</h2>
            <p>
              I picked five issues from the United Nations list and went looking for data that nobody expects to find there. Everything here
              is drawn from real records, and you can poke at all of it.
            </p>
          </div>
        </div>
        <div className="world-tabs" role="tablist" aria-label="Choose a story" ref={stage} onKeyDown={onKey}>
          {stories.map((s, i) => (
            <button
              key={s.issue}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`world-tab-${i}`}
              aria-selected={i === open}
              aria-controls="world-panel"
              tabIndex={i === open ? 0 : -1}
              onClick={() => setOpen(i)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={s.icon} />
              </svg>
              <span>
                {s.issue}
                <small>{s.hint}</small>
              </span>
            </button>
          ))}
        </div>
        <div id="world-panel" role="tabpanel" aria-labelledby={`world-tab-${open}`}>
          <View />
        </div>
        <div className="world-next">
          <button
            type="button"
            className="btn btn-outline-dark"
            onClick={() => {
              setOpen(next);
              stage.current?.scrollIntoView({ block: "start" });
            }}
          >
            {`${next === 0 ? "Back to" : "Continue to"} ${stories[next].issue.toLowerCase()}`}
          </button>
        </div>
      </div>
    </section>
  );
}
